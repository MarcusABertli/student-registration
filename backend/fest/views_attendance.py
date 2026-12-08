import json

from django.db.models import Q
from django.utils import timezone
from rest_framework import status
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Participant, Registration
from .permissions import (
    IsVolunteerOrStaff,
    get_scoped_event_ids_for_user,
    get_staff_profile,
    user_has_permission,
)
from .serializers import (
    ParticipantRegistrationPayloadSerializer,
    RegistrationCreateSerializer,
    RegistrationTicketSerializer,
)
from .views import perform_registration_creation
from .views_auth import resolve_or_create_participant
from .visibility_service import compute_visibility_snapshot


def _lookup_registration_from_qr(raw_qr: str) -> Registration | None:
    token = (raw_qr or "").strip()
    if not token:
        return None
    qr_token_val = ""
    ticket_val = ""
    if token.startswith("{"):
        try:
            parsed = json.loads(token)
            qr_token_val = str(parsed.get("qr_token") or "").strip()
            ticket_val = str(parsed.get("ticket_id") or "").strip()
        except json.JSONDecodeError:
            pass
    if not qr_token_val and not ticket_val:
        if token.upper().startswith("VB27-"):
            ticket_val = token
        else:
            qr_token_val = token

    qs = Registration.objects.select_related("event", "participant", "checked_in_by").filter(
        is_deleted=False
    )
    if qr_token_val:
        reg = qs.filter(qr_token=qr_token_val).first()
        if reg:
            return reg
    if ticket_val:
        return qs.filter(ticket_id__iexact=ticket_val).first()
    return None


class VerifyQRView(APIView):
    permission_classes = [IsVolunteerOrStaff]

    def post(self, request):
        raw_qr = request.data.get("qr_payload") or request.data.get("qr_token") or request.data.get("ticket_id") or ""
        reg = _lookup_registration_from_qr(str(raw_qr))
        if not reg:
            return Response(
                {"valid": False, "detail": "Invalid, revoked, or deleted pass."},
                status=status.HTTP_404_NOT_FOUND,
            )

        scoped_ids = get_scoped_event_ids_for_user(request.user)
        if scoped_ids is not None and reg.event_id not in scoped_ids:
            return Response(
                {"valid": False, "detail": "You are not assigned to check in participants for this event."},
                status=status.HTTP_403_FORBIDDEN,
            )

        already_checked_in = reg.attendance_status == Registration.ATTENDANCE_PRESENT
        snapshot = compute_visibility_snapshot(request)
        return Response(
            {
                "valid": True,
                "already_checked_in": already_checked_in,
                "registration": RegistrationTicketSerializer(
                    reg, context={"request": request, "visibility_snapshot": snapshot}
                ).data,
            }
        )


class MarkAttendanceView(APIView):
    permission_classes = [IsVolunteerOrStaff]

    def post(self, request):
        raw_qr = request.data.get("qr_payload") or request.data.get("qr_token") or request.data.get("ticket_id") or ""
        expected_event_id = request.data.get("event_id")

        reg = _lookup_registration_from_qr(str(raw_qr))
        if not reg:
            return Response(
                {"detail": "Ticket or QR pass not found."},
                status=status.HTTP_404_NOT_FOUND,
            )

        if expected_event_id and str(reg.event_id) != str(expected_event_id):
            return Response(
                {"detail": "This QR pass belongs to a different event."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if reg.registration_status == Registration.STATUS_CANCELLED:
            return Response(
                {"detail": "This registration has been cancelled."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        scoped_ids = get_scoped_event_ids_for_user(request.user)
        if scoped_ids is not None and reg.event_id not in scoped_ids:
            return Response(
                {"detail": "Not authorized for this event's check-in."},
                status=status.HTTP_403_FORBIDDEN,
            )

        if reg.attendance_status == Registration.ATTENDANCE_PRESENT:
            checked_time = reg.checked_in_at.strftime("%H:%M") if reg.checked_in_at else "earlier"
            return Response(
                {
                    "detail": f"Duplicate check-in prevented: {reg.ticket_id} already checked in at {checked_time}.",
                    "registration": RegistrationTicketSerializer(reg, context={"request": request}).data,
                },
                status=status.HTTP_409_CONFLICT,
            )

        reg.attendance_status = Registration.ATTENDANCE_PRESENT
        reg.checked_in_at = timezone.now()
        reg.checked_in_by = get_staff_profile(request.user)
        reg.save(update_fields=["attendance_status", "checked_in_at", "checked_in_by"])

        return Response(
            {
                "detail": f"Checked in {reg.team_name or reg.leader_name} ({reg.ticket_id}).",
                "registration": RegistrationTicketSerializer(reg, context={"request": request}).data,
            },
            status=status.HTTP_200_OK,
        )


class AttendanceListView(APIView):
    permission_classes = [IsVolunteerOrStaff]

    def get(self, request):
        qs = Registration.objects.select_related("event", "participant", "checked_in_by").filter(
            is_deleted=False, attendance_status=Registration.ATTENDANCE_PRESENT
        )
        scoped_ids = get_scoped_event_ids_for_user(request.user)
        if scoped_ids is not None:
            qs = qs.filter(event_id__in=scoped_ids)
        event_id = request.query_params.get("event")
        if event_id and event_id.isdigit():
            qs = qs.filter(event_id=int(event_id))
        return Response(RegistrationTicketSerializer(qs, many=True, context={"request": request}).data)


class SpotRegistrationView(APIView):
    permission_classes = [IsVolunteerOrStaff]
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    def post(self, request):
        if not user_has_permission(request.user, "can_create_registrations"):
            return Response(
                {"detail": "You do not have permission to perform spot registrations."},
                status=status.HTTP_403_FORBIDDEN,
            )

        # Build / resolve participant cleanly first
        p_payload = {
            "full_name": request.data.get("full_name") or request.data.get("leader_name", ""),
            "email": request.data.get("email") or request.data.get("leader_email", ""),
            "whatsapp_number": request.data.get("whatsapp_number") or request.data.get("leader_whatsapp", ""),
            "category": request.data.get("category") or Participant.CATEGORY_COLLEGE,
            "institution_name": request.data.get("institution_name", ""),
            "class_course_dept": request.data.get("class_course_dept", ""),
            "semester": request.data.get("semester", ""),
        }
        p_serializer = ParticipantRegistrationPayloadSerializer(data=p_payload)
        p_serializer.is_valid(raise_exception=True)
        pv = p_serializer.validated_data

        _u, participant = resolve_or_create_participant(
            email=pv["email"],
            full_name=pv["full_name"],
            whatsapp_number=pv["whatsapp_number"],
            category=pv["category"],
            institution_name=pv["institution_name"],
            class_course_dept=pv["class_course_dept"],
            semester=pv["semester"],
            auth_provider=Participant.AUTH_SPOT,
            email_verified=True,
        )

        event_id = request.data.get("event")
        scoped_ids = get_scoped_event_ids_for_user(request.user)
        if scoped_ids is not None and event_id and int(event_id) not in scoped_ids:
            return Response(
                {"detail": "Not assigned to this event for spot registration."},
                status=status.HTTP_403_FORBIDDEN,
            )

        id_card_files = request.FILES.getlist("id_cards")
        reg_serializer = RegistrationCreateSerializer(
            data=request.data,
            context={
                "request": request,
                "participant": participant,
                "id_card_files": id_card_files,
                "is_spot": True,
            },
        )
        reg_serializer.is_valid(raise_exception=True)

        reg, _pdf, (email_sent, email_mode, email_msg) = perform_registration_creation(
            validated_data=reg_serializer.validated_data,
            participant=participant,
            id_card_files=id_card_files,
            request_user=request.user,
            registration_source=Registration.SOURCE_SPOT,
            payment_status=Registration.PAYMENT_SPOT_PAID,
        )

        # Optional immediate check-in at spot desk
        if str(request.data.get("mark_present", "true")).lower() in {"true", "1", "yes"}:
            Attendance.objects.get_or_create(
                registration=reg,
                defaults={
                    "participant": participant,
                    "event": reg.event,
                    "status": Attendance.STATUS_PRESENT,
                    "marked_by": request.user,
                    "verification_method": Attendance.METHOD_MANUAL,
                    "notes": "Auto checked-in via Spot Desk",
                },
            )

        snapshot = compute_visibility_snapshot(request)
        data = RegistrationTicketSerializer(
            reg, context={"request": request, "visibility_snapshot": snapshot}
        ).data
        data["email_sent"] = email_sent
        data["email_message"] = email_msg
        return Response(data, status=status.HTTP_201_CREATED)
