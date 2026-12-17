import logging

from django.db import IntegrityError, transaction
from django.db.models import Q
from django.http import HttpResponse
from django.shortcuts import get_object_or_404
from rest_framework import status
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from .email_service import send_ticket_confirmation_email
from .models import (
    Event,
    GalleryImage,
    IndividualWinner,
    Participant,
    Registration,
    SiteConfiguration,
    Sponsor,
    TeamMatch,
    TeamStanding,
)
from .permissions import get_staff_profile
from .serializers import (
    ContactMessageSerializer,
    EventSerializer,
    GalleryImageSerializer,
    IndividualWinnerSerializer,
    RegistrationCreateSerializer,
    RegistrationTicketSerializer,
    SponsorSerializer,
    TeamMatchSerializer,
    TeamStandingSerializer,
)
from .utils import attach_qr_code, generate_ticket_pdf, generate_unique_ticket_id
from .visibility_service import compute_visibility_snapshot

logger = logging.getLogger(__name__)


def perform_registration_creation(
    *,
    validated_data: dict,
    participant: Participant | None,
    id_card_files: list,
    request_user=None,
    registration_source: str = Registration.SOURCE_ONLINE,
    payment_status: str | None = None,
) -> tuple[Registration, bytes, tuple[bool, str, str]]:
    """Shared transactional service for both Online Registration and Spot Desk Registration."""
    event: Event = validated_data["event"]
    fc = event.form_config if isinstance(event.form_config, dict) else {}

    reg_category = validated_data.pop("category", None)

    if payment_status is None:
        if registration_source == Registration.SOURCE_SPOT:
            payment_status = Registration.PAYMENT_SPOT_PAID
        elif event.day == Event.DAY_ONE:
            payment_status = Registration.PAYMENT_NOT_REQUIRED
        elif fc.get("payment_required") or validated_data.get("payment_screenshot"):
            payment_status = Registration.PAYMENT_PENDING
        else:
            payment_status = Registration.PAYMENT_NOT_REQUIRED

    with transaction.atomic():
        if participant:
            changed = False
            new_name = (validated_data.get("leader_name") or "").strip()
            new_wa = (validated_data.get("leader_whatsapp") or "").strip()
            new_inst = (validated_data.get("institution_name") or "").strip()
            new_cls = (validated_data.get("class_course_dept") or "").strip()
            new_sem = (validated_data.get("semester") or "").strip()
            if (
                registration_source == Registration.SOURCE_SPOT
                and reg_category in {Participant.CATEGORY_SCHOOL, Participant.CATEGORY_COLLEGE}
                and participant.category != reg_category
            ):
                participant.category = reg_category
                changed = True
            if new_name and not participant.full_name:
                participant.full_name = new_name
                changed = True
            if new_wa and new_wa != participant.whatsapp_number:
                participant.whatsapp_number = new_wa
                changed = True
            if new_inst:
                if participant.category == Participant.CATEGORY_SCHOOL:
                    if participant.school_name != new_inst:
                        participant.school_name = new_inst
                        changed = True
                elif participant.college_name != new_inst:
                    participant.college_name = new_inst
                    changed = True
            if new_cls:
                if participant.category == Participant.CATEGORY_SCHOOL:
                    if participant.student_class != new_cls:
                        participant.student_class = new_cls
                        changed = True
                elif participant.department != new_cls:
                    participant.department = new_cls
                    changed = True
            if participant.category == Participant.CATEGORY_SCHOOL and participant.semester:
                participant.semester = ""
                changed = True
            elif participant.category == Participant.CATEGORY_COLLEGE and new_sem and participant.semester != new_sem:
                participant.semester = new_sem
                changed = True
            if changed:
                participant.save()

        staff_actor = (
            get_staff_profile(request_user)
            if registration_source == Registration.SOURCE_SPOT and request_user
            else None
        )
        reg = Registration(
            event=event,
            participant=participant,
            registration_type=validated_data.get("registration_type", Registration.TYPE_INDIVIDUAL),
            institution_name=validated_data.get("institution_name", ""),
            team_name=validated_data.get("team_name", ""),
            leader_name=validated_data.get("leader_name", ""),
            leader_email=validated_data.get("leader_email", ""),
            leader_whatsapp=validated_data.get("leader_whatsapp", ""),
            alternative_contact=validated_data.get("alternative_contact", ""),
            team_size=validated_data.get("team_size", 1),
            team_members=validated_data.get("team_members", []),
            class_course_dept=validated_data.get("class_course_dept", ""),
            semester=validated_data.get("semester", ""),
            payment_screenshot=(
                None if event.day == Event.DAY_ONE else validated_data.get("payment_screenshot")
            ),
            payment_reference=(
                "" if event.day == Event.DAY_ONE else validated_data.get("payment_reference", "")
            ),
            accepted_rules=validated_data.get("accepted_rules", True),
            registration_status=Registration.STATUS_CONFIRMED,
            registration_source=registration_source,
            payment_status=payment_status,
            registered_by_staff=staff_actor,
        )
        if id_card_files:
            primary_id = id_card_files[0]
            reg.id_card.save(primary_id.name, primary_id, save=False)
        elif participant and participant.id_card:
            reg.id_card = participant.id_card
        reg.ticket_id = generate_unique_ticket_id(event.id)
        attach_qr_code(reg)
        reg.save()

    pdf_bytes = generate_ticket_pdf(reg)
    email_result = send_ticket_confirmation_email(reg, pdf_bytes)
    return reg, pdf_bytes, email_result


class EventListView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        events = Event.objects.filter(is_visible=True)
        day_param = request.query_params.get("day")
        group_param = request.query_params.get("program_group")
        if day_param in {"0", "1", "2"}:
            events = events.filter(day=int(day_param))
        if group_param:
            events = events.filter(program_group=group_param)
        snapshot = compute_visibility_snapshot(request)
        serializer = EventSerializer(
            events,
            many=True,
            context={"request": request, "visibility_snapshot": snapshot},
        )
        return Response(serializer.data)


class EventByDayView(APIView):
    permission_classes = [AllowAny]

    def get(self, request, day: int):
        events = Event.objects.filter(day=day, is_visible=True)
        snapshot = compute_visibility_snapshot(request)
        serializer = EventSerializer(
            events,
            many=True,
            context={"request": request, "visibility_snapshot": snapshot},
        )
        return Response(serializer.data)


class EventDetailView(APIView):
    permission_classes = [AllowAny]

    def get(self, request, lookup: str):
        if lookup.isdigit():
            event = get_object_or_404(Event, pk=int(lookup), is_visible=True)
        else:
            event = get_object_or_404(Event, slug=lookup, is_visible=True)
        snapshot = compute_visibility_snapshot(request)
        serializer = EventSerializer(
            event,
            context={"request": request, "visibility_snapshot": snapshot},
        )
        return Response(serializer.data)


class PublicGalleryListView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        snapshot = compute_visibility_snapshot(request)
        if not snapshot.get("is_gallery_visible", True):
            return Response(
                {
                    "visibility": snapshot,
                    "day1_images": [],
                    "day2_images": [],
                    "highlights": [],
                    "images": [],
                    "events": [],
                }
            )

        allowed_days = [GalleryImage.DAY_HIGHLIGHT]
        if snapshot["day1_gallery_visible"]:
            allowed_days.append(GalleryImage.DAY_ONE)
        if snapshot["day2_gallery_visible"]:
            allowed_days.append(GalleryImage.DAY_TWO)

        qs = GalleryImage.objects.select_related("event").filter(
            is_visible=True, day__in=allowed_days
        )

        day_param = (request.query_params.get("day") or "").strip()
        if day_param in {"0", "1", "2"}:
            qs = qs.filter(day=int(day_param))

        category_param = (request.query_params.get("category") or "").strip()
        if category_param and category_param.lower() != "all":
            qs = qs.filter(category__iexact=category_param)

        type_param = (request.query_params.get("gallery_type") or "").strip().upper()
        if type_param in {GalleryImage.TYPE_GENERAL, GalleryImage.TYPE_COMPETITION}:
            qs = qs.filter(gallery_type=type_param)

        event_param = (request.query_params.get("event") or "").strip()
        if event_param and event_param.isdigit():
            qs = qs.filter(event_id=int(event_param))

        serialized = GalleryImageSerializer(
            qs, many=True, context={"request": request}
        ).data

        day1_images = [img for img in serialized if img["day"] == GalleryImage.DAY_ONE]
        day2_images = [img for img in serialized if img["day"] == GalleryImage.DAY_TWO]
        highlights = [img for img in serialized if img["day"] == GalleryImage.DAY_HIGHLIGHT]

        linked_events = list(
            Event.objects.filter(gallery_images__is_visible=True)
            .distinct()
            .values("id", "event_name", "title", "day")
        )

        return Response(
            {
                "visibility": snapshot,
                "day1_images": day1_images,
                "day2_images": day2_images,
                "highlights": highlights,
                "images": serialized,
                "events": linked_events,
            }
        )


class PublicLeaderboardView(APIView):
    permission_classes = [AllowAny]

    def _serialize_day(self, day: int, published: bool, request):
        if not published:
            return {"published": False, "matches": [], "standings": []}
        match_qs = TeamMatch.objects.select_related("event").filter(
            day=day, is_published=True
        )
        matches = TeamMatchSerializer(
            match_qs, many=True, context={"request": request}
        ).data
        qs = TeamStanding.objects.select_related("event").filter(
            day=day, is_published=True
        )
        rows = TeamStandingSerializer(qs, many=True, context={"request": request}).data
        for idx, row in enumerate(rows, start=1):
            row["rank"] = idx
        return {"published": True, "matches": matches, "standings": rows}

    def get(self, request):
        cfg = SiteConfiguration.get_solo()
        snapshot = compute_visibility_snapshot(request)
        day1_data = self._serialize_day(
            TeamStanding.DAY_ONE,
            cfg.day1_leaderboard_published and snapshot["day1_gallery_visible"],
            request,
        )
        day2_data = self._serialize_day(
            TeamStanding.DAY_TWO,
            cfg.day2_leaderboard_published and snapshot["day2_gallery_visible"],
            request,
        )
        return Response(
            {
                "visibility": snapshot,
                "day1": day1_data,
                "day2": day2_data,
            }
        )


class PublicWinnersView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        snapshot = compute_visibility_snapshot(request)
        allowed_days = []
        if snapshot["day1_gallery_visible"]:
            allowed_days.append(IndividualWinner.DAY_ONE)
        if snapshot["day2_gallery_visible"]:
            allowed_days.append(IndividualWinner.DAY_TWO)

        qs = (
            IndividualWinner.objects.select_related("event")
            .filter(is_published=True, event__is_visible=True, day__in=allowed_days)
            .order_by("day", "event__display_order", "event__event_name", "position")
        )

        day_param = (request.query_params.get("day") or "").strip()
        if day_param in {"1", "2"}:
            qs = qs.filter(day=int(day_param))

        event_param = (request.query_params.get("event") or "").strip()
        if event_param and event_param.isdigit():
            qs = qs.filter(event_id=int(event_param))

        cat_param = (request.query_params.get("category") or "").strip().upper()
        if cat_param and cat_param != "ALL":
            qs = qs.filter(event__category=cat_param)

        serialized = IndividualWinnerSerializer(
            qs, many=True, context={"request": request}
        ).data

        grouped = {}
        for item in serialized:
            ev_id = item["event"]
            if ev_id not in grouped:
                grouped[ev_id] = {
                    "event_id": ev_id,
                    "event_name": item["event_name"],
                    "event_category": item["event_category"],
                    "day": item["day"],
                    "winners": [],
                }
            grouped[ev_id]["winners"].append(item)

        return Response(
            {
                "events": list(grouped.values()),
                "winners": serialized,
            }
        )


class PublicSponsorListView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        sponsors = Sponsor.objects.filter(is_visible=True)
        serializer = SponsorSerializer(sponsors, many=True, context={"request": request})
        return Response(serializer.data)


class PublicScheduleListView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        snapshot = compute_visibility_snapshot(request)
        allowed_days = []
        if snapshot["day1_schedule_visible"]:
            allowed_days.append(Event.DAY_ONE)
        if snapshot["day2_schedule_visible"]:
            allowed_days.append(Event.DAY_TWO)
        if snapshot["schedule_visible"]:
            allowed_days.append(Event.DAY_BOTH)

        if allowed_days:
            qs = Event.objects.filter(is_visible=True, day__in=allowed_days)
            items = [
                {
                    "id": e.id,
                    "day": e.day,
                    "event": e.id,
                    "title": e.title or e.event_name,
                    "category": e.category,
                    "time_label": e.time,
                    "venue": e.venue,
                    "summary": e.summary,
                    "description": e.description,
                    "is_spot_registration_only": e.is_spot_registration_only,
                    "display_order": e.display_order,
                }
                for e in qs
            ]
        else:
            items = []

        return Response(
            {
                "visibility": snapshot,
                "day1_items": [i for i in items if i["day"] in {Event.DAY_ONE, Event.DAY_BOTH}],
                "day2_items": [i for i in items if i["day"] in {Event.DAY_TWO, Event.DAY_BOTH}],
                "items": items,
            }
        )


class RegistrationCreateView(APIView):
    permission_classes = [IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    def post(self, request):
        participant = getattr(request.user, "participant_profile", None)
        if not participant:
            return Response(
                {
                    "detail": "Please complete Participant Account Verification via Hero Register before enrolling in an event."
                },
                status=status.HTTP_403_FORBIDDEN,
            )

        id_card_files = request.FILES.getlist("id_cards")
        if not id_card_files and request.FILES.get("id_card"):
            id_card_files = [request.FILES.get("id_card")]

        serializer = RegistrationCreateSerializer(
            data=request.data,
            context={
                "request": request,
                "participant": participant,
                "id_card_files": id_card_files,
            },
        )
        serializer.is_valid(raise_exception=True)

        try:
            reg, _pdf_bytes, (email_sent, email_mode, email_msg) = perform_registration_creation(
                validated_data=serializer.validated_data,
                participant=participant,
                id_card_files=id_card_files,
                request_user=request.user,
                registration_source=Registration.SOURCE_ONLINE,
            )
        except IntegrityError:
            return Response(
                {"detail": "You have already registered for this event."},
                status=status.HTTP_409_CONFLICT,
            )

        snapshot = compute_visibility_snapshot(request)
        response_data = RegistrationTicketSerializer(
            reg,
            context={"request": request, "visibility_snapshot": snapshot},
        ).data
        response_data["email_sent"] = email_sent
        response_data["email_mode"] = email_mode
        response_data["email_message"] = email_msg
        return Response(response_data, status=status.HTTP_201_CREATED)


class MyRegistrationsView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        participant = getattr(request.user, "participant_profile", None)
        if not participant:
            return Response([])
        regs = (
            Registration.objects.select_related("event", "participant", "checked_in_by")
            .filter(participant=participant, is_deleted=False)
        )
        snapshot = compute_visibility_snapshot(request)
        return Response(
            RegistrationTicketSerializer(
                regs,
                many=True,
                context={"request": request, "visibility_snapshot": snapshot},
            ).data
        )


class TicketDetailView(APIView):
    permission_classes = [AllowAny]

    def get(self, request, ticket_id: str):
        reg = get_object_or_404(
            Registration.objects.select_related("event", "participant", "checked_in_by"),
            ticket_id=ticket_id,
            is_deleted=False,
        )
        snapshot = compute_visibility_snapshot(request)
        return Response(
            RegistrationTicketSerializer(
                reg, context={"request": request, "visibility_snapshot": snapshot}
            ).data
        )


class TicketPdfDownloadView(APIView):
    permission_classes = [AllowAny]

    def get(self, request, ticket_id: str):
        reg = get_object_or_404(
            Registration.objects.select_related("event"),
            ticket_id=ticket_id,
            is_deleted=False,
        )
        pdf_bytes = generate_ticket_pdf(reg)
        response = HttpResponse(pdf_bytes, content_type="application/pdf")
        response["Content-Disposition"] = f'attachment; filename="VIBRANZA27-{reg.ticket_id}.pdf"'
        return response


class ContactMessageCreateView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = ContactMessageSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        obj = serializer.save()
        return Response(
            {
                "id": obj.id,
                "detail": "Your message has been received. Our team will get back to you soon.",
            },
            status=status.HTTP_201_CREATED,
        )
