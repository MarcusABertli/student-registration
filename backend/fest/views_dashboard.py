from django.contrib.auth import get_user_model
from django.core.paginator import Paginator
from django.db import IntegrityError, transaction
from django.db.models import Count, Q, Sum
from django.http import HttpResponse
from django.shortcuts import get_object_or_404
from django.utils import timezone
from rest_framework import status
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from rest_framework.response import Response
from rest_framework.views import APIView

from .export_service import (
    build_registrations_csv_bytes,
    build_registrations_xlsx_bytes,
)
from .models import (
    Event,
    GalleryImage,
    Registration,
    SiteConfiguration,
    Sponsor,
    Staff,
)
from .permissions import (
    ROLE_MAIN_ADMIN,
    IsDashboardStaff,
    get_scoped_event_ids_for_user,
    get_staff_profile,
    get_subadmin_permissions,
    get_user_role,
    user_has_permission,
)
from .serializers import (
    DashboardEventSerializer,
    DashboardRegistrationSerializer,
    GalleryImageSerializer,
    SiteConfigurationSerializer,
    SponsorSerializer,
)
from .visibility_service import compute_visibility_snapshot

User = get_user_model()


def _parse_bool(val, default=False):
    if isinstance(val, bool):
        return val
    if val is None:
        return default
    return str(val).strip().lower() in {"1", "true", "yes", "on"}


def _apply_registration_filters(user, params):
    qs = Registration.objects.select_related(
        "event", "participant", "checked_in_by", "registered_by_staff"
    )

    scoped_ids = get_scoped_event_ids_for_user(user)
    if scoped_ids is not None:
        qs = qs.filter(event_id__in=scoped_ids)

    can_see_deleted = get_user_role(user) == ROLE_MAIN_ADMIN
    include_deleted = params.get("include_deleted") == "true" and can_see_deleted
    if not include_deleted:
        qs = qs.filter(is_deleted=False)
    elif params.get("only_deleted") == "true":
        qs = qs.filter(is_deleted=True)

    search = (params.get("search") or "").strip()
    if search:
        qs = qs.filter(
            Q(ticket_id__icontains=search)
            | Q(leader_name__icontains=search)
            | Q(leader_email__icontains=search)
            | Q(leader_whatsapp__icontains=search)
            | Q(team_name__icontains=search)
            | Q(institution_name__icontains=search)
            | Q(payment_reference__icontains=search)
            | Q(event__event_name__icontains=search)
            | Q(event__title__icontains=search)
        )

    event_param = (params.get("event") or "").strip()
    if event_param:
        if event_param.isdigit():
            qs = qs.filter(event_id=int(event_param))
        else:
            qs = qs.filter(event__slug=event_param)

    day_param = (params.get("day") or "").strip()
    if day_param in {"0", "1", "2"}:
        qs = qs.filter(event__day=int(day_param))

    date_scope = (params.get("date_scope") or "any").strip().lower()
    date_param = (params.get("date") or "").strip()
    if date_param:
        if date_scope == "event":
            qs = qs.filter(event__event_date=date_param)
        elif date_scope == "registered":
            qs = qs.filter(created_at__date=date_param)
        else:
            qs = qs.filter(
                Q(created_at__date=date_param) | Q(event__event_date=date_param)
            )

    date_from = (params.get("date_from") or "").strip()
    if date_from:
        if date_scope == "event":
            qs = qs.filter(event__event_date__gte=date_from)
        elif date_scope == "registered":
            qs = qs.filter(created_at__date__gte=date_from)
        else:
            qs = qs.filter(
                Q(created_at__date__gte=date_from) | Q(event__event_date__gte=date_from)
            )

    date_to = (params.get("date_to") or "").strip()
    if date_to:
        if date_scope == "event":
            qs = qs.filter(event__event_date__lte=date_to)
        elif date_scope == "registered":
            qs = qs.filter(created_at__date__lte=date_to)
        else:
            qs = qs.filter(
                Q(created_at__date__lte=date_to) | Q(event__event_date__lte=date_to)
            )

    institution = (params.get("institution") or "").strip()
    if institution:
        qs = qs.filter(institution_name__icontains=institution)

    department = (params.get("department") or "").strip()
    if department:
        qs = qs.filter(class_course_dept__icontains=department)

    semester = (params.get("semester") or "").strip()
    if semester:
        qs = qs.filter(semester__icontains=semester)

    reg_type = (params.get("registration_type") or params.get("participation_type") or "").strip().upper()
    if reg_type == "SOLO":
        reg_type = Registration.TYPE_INDIVIDUAL
    if reg_type in {Registration.TYPE_INDIVIDUAL, Registration.TYPE_TEAM}:
        qs = qs.filter(registration_type=reg_type)

    reg_status = (params.get("registration_status") or "").strip().upper()
    if reg_status in {
        Registration.STATUS_PENDING,
        Registration.STATUS_CONFIRMED,
        Registration.STATUS_CANCELLED,
    }:
        qs = qs.filter(registration_status=reg_status)

    att_status = (params.get("attendance_status") or "").strip().upper()
    if att_status in {Registration.ATTENDANCE_PENDING, Registration.ATTENDANCE_PRESENT}:
        qs = qs.filter(attendance_status=att_status)

    payment_status = (params.get("payment_status") or "").strip().upper()
    if payment_status:
        qs = qs.filter(payment_status=payment_status)

    source = (params.get("source") or "").strip().upper()
    if source in {Registration.SOURCE_ONLINE, Registration.SOURCE_SPOT}:
        qs = qs.filter(registration_source=source)

    ids_param = (params.get("ids") or "").strip()
    if ids_param:
        id_list = [int(x) for x in ids_param.split(",") if x.strip().isdigit()]
        if id_list:
            qs = qs.filter(id__in=id_list)

    sort_map = {
        "created_at": "created_at",
        "ticket_id": "ticket_id",
        "name": "leader_name",
        "event": "event__event_name",
        "team_size": "team_size",
        "payment_status": "payment_status",
        "institution": "institution_name",
        "event_date": "event__event_date",
    }
    sort_by = sort_map.get(params.get("sort_by", "created_at"), "created_at")
    sort_dir = params.get("sort_dir", "desc").lower()
    order_expr = f"-{sort_by}" if sort_dir == "desc" else sort_by
    return qs.order_by(order_expr, "-id")


class DashboardOverviewView(APIView):
    permission_classes = [IsDashboardStaff]

    def get(self, request):
        role = get_user_role(request.user)
        permissions = get_subadmin_permissions(request.user)
        scoped_ids = get_scoped_event_ids_for_user(request.user)

        active_regs = Registration.objects.filter(is_deleted=False)
        event_qs = Event.objects.filter(is_visible=True)

        if scoped_ids is not None:
            active_regs = active_regs.filter(event_id__in=scoped_ids)
            event_qs = event_qs.filter(id__in=scoped_ids)

        totals = active_regs.aggregate(
            total_registrations=Count("id"),
            total_participants=Sum("team_size"),
        )
        team_count = active_regs.filter(registration_type=Registration.TYPE_TEAM).count()
        solo_count = active_regs.filter(registration_type=Registration.TYPE_INDIVIDUAL).count()
        spot_count = active_regs.filter(registration_source=Registration.SOURCE_SPOT).count()
        confirmed_count = active_regs.filter(registration_status=Registration.STATUS_CONFIRMED).count()
        pending_count = active_regs.filter(registration_status=Registration.STATUS_PENDING).count()
        cancelled_count = active_regs.filter(registration_status=Registration.STATUS_CANCELLED).count()
        checked_in_count = active_regs.filter(attendance_status=Registration.ATTENDANCE_PRESENT).count()

        event_breakdown = list(
            event_qs.annotate(
                registration_count=Count(
                    "registrations", filter=Q(registrations__is_deleted=False), distinct=True
                ),
                seat_count=Sum(
                    "registrations__team_size", filter=Q(registrations__is_deleted=False)
                ),
                checked_in_count=Count(
                    "registrations",
                    filter=Q(
                        registrations__is_deleted=False,
                        registrations__attendance_status=Registration.ATTENDANCE_PRESENT,
                    ),
                    distinct=True,
                ),
            )
            .order_by("display_order", "day", "id")
            .values(
                "id",
                "slug",
                "event_name",
                "title",
                "day",
                "event_date",
                "program_group",
                "participation_type",
                "is_registration_open",
                "whatsapp_invite_link",
                "registration_count",
                "seat_count",
                "checked_in_count",
            )
        )
        for ev in event_breakdown:
            ev["seat_count"] = ev["seat_count"] or 0
            ev["has_whatsapp_group"] = bool((ev.pop("whatsapp_invite_link", "") or "").strip())

        deleted_count = (
            Registration.objects.filter(is_deleted=True).count()
            if role == ROLE_MAIN_ADMIN
            else 0
        )

        return Response(
            {
                "role": role,
                "permissions": permissions,
                "scoped_event_ids": scoped_ids,
                "stats": {
                    "total_registrations": totals["total_registrations"] or 0,
                    "total_participants": totals["total_participants"] or 0,
                    "confirmed_count": confirmed_count,
                    "pending_count": pending_count,
                    "cancelled_count": cancelled_count,
                    "team_registrations": team_count,
                    "individual_registrations": solo_count,
                    "spot_registrations": spot_count,
                    "checked_in_count": checked_in_count,
                    "deleted_count": deleted_count,
                    "total_events": len(event_breakdown),
                },
                "event_breakdown": event_breakdown,
                "visibility": compute_visibility_snapshot(request),
            }
        )


class DashboardRegistrationsView(APIView):
    permission_classes = [IsDashboardStaff]

    def get(self, request):
        if not user_has_permission(request.user, "can_view_registrations"):
            return Response(
                {"detail": "You do not have permission to view registrations."},
                status=status.HTTP_403_FORBIDDEN,
            )

        qs = _apply_registration_filters(request.user, request.query_params)
        page_num = max(int(request.query_params.get("page", 1) or 1), 1)
        page_size = min(max(int(request.query_params.get("page_size", 20) or 20), 5), 100)

        paginator = Paginator(qs, page_size)
        page_obj = paginator.get_page(page_num)
        serializer = DashboardRegistrationSerializer(
            page_obj.object_list, many=True, context={"request": request}
        )
        return Response(
            {
                "results": serializer.data,
                "total": paginator.count,
                "page": page_obj.number,
                "page_size": page_size,
                "total_pages": paginator.num_pages,
            }
        )


class DashboardRegistrationDetailView(APIView):
    permission_classes = [IsDashboardStaff]

    def get(self, request, pk: int):
        if not user_has_permission(request.user, "can_view_registrations"):
            return Response(
                {"detail": "You do not have permission to view registrations."},
                status=status.HTTP_403_FORBIDDEN,
            )
        reg = get_object_or_404(
            Registration.objects.select_related("event", "participant", "checked_in_by"),
            pk=pk,
        )
        scoped_ids = get_scoped_event_ids_for_user(request.user)
        if scoped_ids is not None and reg.event_id not in scoped_ids:
            return Response({"detail": "Outside your assigned event scope."}, status=status.HTTP_403_FORBIDDEN)
        if reg.is_deleted and get_user_role(request.user) != ROLE_MAIN_ADMIN:
            return Response({"detail": "Registration record not found."}, status=status.HTTP_404_NOT_FOUND)
        return Response(DashboardRegistrationSerializer(reg, context={"request": request}).data)

    def patch(self, request, pk: int):
        if not user_has_permission(request.user, "can_edit_registrations"):
            return Response(
                {"detail": "You do not have permission to edit registration records."},
                status=status.HTTP_403_FORBIDDEN,
            )
        reg = get_object_or_404(Registration, pk=pk)
        scoped_ids = get_scoped_event_ids_for_user(request.user)
        if scoped_ids is not None and reg.event_id not in scoped_ids:
            return Response({"detail": "Outside your assigned event scope."}, status=status.HTTP_403_FORBIDDEN)

        allowed_payment = {c[0] for c in Registration.PAYMENT_STATUS_CHOICES}
        allowed_status = {c[0] for c in Registration.STATUS_CHOICES}
        allowed_attendance = {c[0] for c in Registration.ATTENDANCE_STATUS_CHOICES}
        updates = []

        if "payment_status" in request.data:
            val = str(request.data["payment_status"]).upper()
            if val in allowed_payment:
                reg.payment_status = val
                updates.append("payment_status")
        if "registration_status" in request.data:
            val = str(request.data["registration_status"]).upper()
            if val in allowed_status:
                reg.registration_status = val
                updates.append("registration_status")
        if "attendance_status" in request.data:
            val = str(request.data["attendance_status"]).upper()
            if val in allowed_attendance:
                reg.attendance_status = val
                updates.append("attendance_status")
                if val == Registration.ATTENDANCE_PRESENT:
                    reg.checked_in_at = timezone.now()
                    reg.checked_in_by = get_staff_profile(request.user)
                else:
                    reg.checked_in_at = None
                    reg.checked_in_by = None
                updates.extend(["checked_in_at", "checked_in_by"])

        if updates:
            reg.save(update_fields=list(dict.fromkeys(updates)))

        return Response(
            DashboardRegistrationSerializer(reg, context={"request": request}).data
        )


class DashboardRegistrationSoftDeleteView(APIView):
    permission_classes = [IsDashboardStaff]

    def post(self, request, pk: int):
        if not user_has_permission(request.user, "can_delete_registrations"):
            return Response(
                {"detail": "You do not have permission to delete registrations."},
                status=status.HTTP_403_FORBIDDEN,
            )
        reg = get_object_or_404(Registration, pk=pk, is_deleted=False)
        scoped_ids = get_scoped_event_ids_for_user(request.user)
        if scoped_ids is not None and reg.event_id not in scoped_ids:
            return Response(
                {"detail": "You cannot access or delete registrations outside your assigned events."},
                status=status.HTTP_403_FORBIDDEN,
            )
        reason = str(request.data.get("reason") or "").strip() or "Removed via dashboard"

        reg.is_deleted = True
        reg.deleted_at = timezone.now()
        reg.deleted_by = request.user
        reg.deletion_reason = reason
        reg.save(update_fields=["is_deleted", "deleted_at", "deleted_by", "deletion_reason"])

        return Response({"detail": f"Registration {reg.ticket_id} deleted."})


class DashboardRegistrationRestoreView(APIView):
    permission_classes = [IsDashboardStaff]

    def post(self, request, pk: int):
        if get_user_role(request.user) != ROLE_MAIN_ADMIN:
            return Response(
                {"detail": "Only Main Administrator can restore deleted registrations."},
                status=status.HTTP_403_FORBIDDEN,
            )
        reg = get_object_or_404(Registration, pk=pk, is_deleted=True)
        try:
            reg.is_deleted = False
            reg.deleted_at = None
            reg.deleted_by = None
            reg.deletion_reason = ""
            reg.save(update_fields=["is_deleted", "deleted_at", "deleted_by", "deletion_reason"])
        except IntegrityError:
            return Response(
                {"detail": "Cannot restore because an active registration already exists for this participant and event."},
                status=status.HTTP_409_CONFLICT,
            )
        return Response({"detail": f"Registration {reg.ticket_id} restored."})


class DashboardExportCSVView(APIView):
    permission_classes = [IsDashboardStaff]

    def get(self, request):
        if not user_has_permission(request.user, "can_export_data"):
            return Response(
                {"detail": "You do not have permission to export registration data."},
                status=status.HTTP_403_FORBIDDEN,
            )
        qs = _apply_registration_filters(request.user, request.query_params)
        content = build_registrations_csv_bytes(qs)
        stamp = timezone.localtime().strftime("%Y%m%d_%H%M")
        resp = HttpResponse(content, content_type="text/csv; charset=utf-8")
        resp["Content-Disposition"] = f'attachment; filename="vibranza27_registrations_{stamp}.csv"'
        return resp


class DashboardExportXLSXView(APIView):
    permission_classes = [IsDashboardStaff]

    def get(self, request):
        if not user_has_permission(request.user, "can_export_data"):
            return Response(
                {"detail": "You do not have permission to export registration data."},
                status=status.HTTP_403_FORBIDDEN,
            )
        qs = _apply_registration_filters(request.user, request.query_params)
        content = build_registrations_xlsx_bytes(qs)
        stamp = timezone.localtime().strftime("%Y%m%d_%H%M")
        resp = HttpResponse(
            content,
            content_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        )
        resp["Content-Disposition"] = f'attachment; filename="vibranza27_registrations_{stamp}.xlsx"'
        return resp


class DashboardAuditLogsView(APIView):
    permission_classes = [IsDashboardStaff]

    def get(self, request):
        return Response([])


class DashboardNotificationsView(APIView):
    permission_classes = [IsDashboardStaff]

    def get(self, request):
        return Response([])


class DashboardEventsView(APIView):
    permission_classes = [IsDashboardStaff]
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    def get(self, request):
        qs = Event.objects.annotate(
            registered_count=Count("registrations", filter=Q(registrations__is_deleted=False))
        )
        scoped_ids = get_scoped_event_ids_for_user(request.user)
        if scoped_ids is not None:
            qs = qs.filter(id__in=scoped_ids)
        snapshot = compute_visibility_snapshot(request)
        return Response(
            DashboardEventSerializer(
                qs.order_by("day", "display_order", "id"),
                many=True,
                context={"request": request, "visibility_snapshot": snapshot},
            ).data
        )

    def post(self, request):
        if not user_has_permission(request.user, "can_manage_events"):
            return Response({"detail": "Not permitted to create events."}, status=status.HTTP_403_FORBIDDEN)
        serializer = DashboardEventSerializer(data=request.data, context={"request": request})
        serializer.is_valid(raise_exception=True)
        ev = serializer.save()
        return Response(
            DashboardEventSerializer(ev, context={"request": request}).data,
            status=status.HTTP_201_CREATED,
        )


class DashboardEventDetailView(APIView):
    permission_classes = [IsDashboardStaff]
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    def patch(self, request, pk: int):
        if not user_has_permission(request.user, "can_manage_events"):
            return Response({"detail": "Not permitted to modify events."}, status=status.HTTP_403_FORBIDDEN)
        ev = get_object_or_404(Event, pk=pk)
        serializer = DashboardEventSerializer(
            ev, data=request.data, partial=True, context={"request": request}
        )
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(DashboardEventSerializer(ev, context={"request": request}).data)


class DashboardGalleryView(APIView):
    permission_classes = [IsDashboardStaff]
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    def get(self, request):
        if not user_has_permission(request.user, "can_manage_gallery"):
            return Response({"detail": "Gallery management permission required."}, status=status.HTTP_403_FORBIDDEN)
        images = GalleryImage.objects.all()
        return Response(GalleryImageSerializer(images, many=True, context={"request": request}).data)

    def post(self, request):
        if not user_has_permission(request.user, "can_manage_gallery"):
            return Response({"detail": "Gallery management permission required."}, status=status.HTTP_403_FORBIDDEN)
        if "image" not in request.FILES:
            return Response({"image": "Please select an image file to upload."}, status=status.HTTP_400_BAD_REQUEST)
        serializer = GalleryImageSerializer(data=request.data, context={"request": request})
        serializer.is_valid(raise_exception=True)
        obj = serializer.save(uploaded_by=request.user)
        return Response(
            GalleryImageSerializer(obj, context={"request": request}).data,
            status=status.HTTP_201_CREATED,
        )


class DashboardGalleryDetailView(APIView):
    permission_classes = [IsDashboardStaff]
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    def patch(self, request, pk: int):
        if not user_has_permission(request.user, "can_manage_gallery"):
            return Response({"detail": "Gallery management permission required."}, status=status.HTTP_403_FORBIDDEN)
        obj = get_object_or_404(GalleryImage, pk=pk)
        serializer = GalleryImageSerializer(
            obj, data=request.data, partial=True, context={"request": request}
        )
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(GalleryImageSerializer(obj, context={"request": request}).data)

    def delete(self, request, pk: int):
        if not user_has_permission(request.user, "can_manage_gallery"):
            return Response({"detail": "Gallery management permission required."}, status=status.HTTP_403_FORBIDDEN)
        obj = get_object_or_404(GalleryImage, pk=pk)
        if obj.image:
            obj.image.delete(save=False)
        obj.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


class DashboardSponsorsView(APIView):
    permission_classes = [IsDashboardStaff]
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    def get(self, request):
        if not user_has_permission(request.user, "can_manage_sponsors"):
            return Response({"detail": "Sponsor management permission required."}, status=status.HTTP_403_FORBIDDEN)
        return Response(
            SponsorSerializer(Sponsor.objects.all(), many=True, context={"request": request}).data
        )

    def post(self, request):
        if not user_has_permission(request.user, "can_manage_sponsors"):
            return Response({"detail": "Sponsor management permission required."}, status=status.HTTP_403_FORBIDDEN)
        serializer = SponsorSerializer(data=request.data, context={"request": request})
        serializer.is_valid(raise_exception=True)
        obj = serializer.save()
        return Response(
            SponsorSerializer(obj, context={"request": request}).data,
            status=status.HTTP_201_CREATED,
        )


class DashboardSponsorDetailView(APIView):
    permission_classes = [IsDashboardStaff]
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    def patch(self, request, pk: int):
        if not user_has_permission(request.user, "can_manage_sponsors"):
            return Response({"detail": "Sponsor management permission required."}, status=status.HTTP_403_FORBIDDEN)
        obj = get_object_or_404(Sponsor, pk=pk)
        serializer = SponsorSerializer(
            obj, data=request.data, partial=True, context={"request": request}
        )
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(SponsorSerializer(obj, context={"request": request}).data)

    def delete(self, request, pk: int):
        if not user_has_permission(request.user, "can_manage_sponsors"):
            return Response({"detail": "Sponsor management permission required."}, status=status.HTTP_403_FORBIDDEN)
        obj = get_object_or_404(Sponsor, pk=pk)
        obj.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


class DashboardSchedulesView(APIView):
    permission_classes = [IsDashboardStaff]

    def get(self, request):
        qs = Event.objects.filter(is_visible=True).order_by("day", "display_order", "id")
        return Response(
            DashboardEventSerializer(qs, many=True, context={"request": request}).data
        )


class DashboardScheduleDetailView(APIView):
    permission_classes = [IsDashboardStaff]

    def patch(self, request, pk: int):
        ev = get_object_or_404(Event, pk=pk)
        serializer = DashboardEventSerializer(
            ev, data=request.data, partial=True, context={"request": request}
        )
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(DashboardEventSerializer(ev, context={"request": request}).data)


class DashboardVisibilityView(APIView):
    permission_classes = [IsDashboardStaff]
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    def get(self, request):
        if not user_has_permission(request.user, "can_manage_visibility"):
            return Response({"detail": "Visibility configuration permission required."}, status=status.HTTP_403_FORBIDDEN)
        cfg = SiteConfiguration.get_solo()
        data = SiteConfigurationSerializer(cfg, context={"request": request}).data
        data["snapshot"] = compute_visibility_snapshot(request)
        return Response(data)

    def patch(self, request):
        if not user_has_permission(request.user, "can_manage_visibility"):
            return Response({"detail": "Visibility configuration permission required."}, status=status.HTTP_403_FORBIDDEN)
        cfg = SiteConfiguration.get_solo()
        serializer = SiteConfigurationSerializer(
            cfg, data=request.data, partial=True, context={"request": request}
        )
        serializer.is_valid(raise_exception=True)
        serializer.save(updated_by=request.user)
        data = SiteConfigurationSerializer(cfg, context={"request": request}).data
        data["snapshot"] = compute_visibility_snapshot(request)
        return Response(data)


class DashboardRolesView(APIView):
    permission_classes = [IsDashboardStaff]

    def get(self, request):
        if not user_has_permission(request.user, "can_manage_roles"):
            return Response({"detail": "Role management permission required."}, status=status.HTTP_403_FORBIDDEN)

        staff_qs = Staff.objects.select_related("user").prefetch_related("assigned_events")
        users_data = [
            {
                "id": st.user_id,
                "staff_id": st.id,
                "username": st.user.username,
                "email": st.email or st.user.email,
                "full_name": st.full_name,
                "role": st.role,
                "phone": st.phone_number,
                "department": st.department,
                "committee_name": st.committee_name,
                "is_active": st.is_active and st.user.is_active,
                "assigned_event_ids": list(st.assigned_events.values_list("id", flat=True)),
            }
            for st in staff_qs
        ]
        return Response(
            {
                "staff": users_data,
                "events": list(Event.objects.values("id", "title", "event_name", "day", "event_date")),
            }
        )

    def post(self, request):
        if not user_has_permission(request.user, "can_manage_roles"):
            return Response({"detail": "Role management permission required."}, status=status.HTTP_403_FORBIDDEN)

        username = str(request.data.get("username") or "").strip()
        email = str(request.data.get("email") or "").strip().lower()
        full_name = str(request.data.get("full_name") or "").strip() or username
        password = str(request.data.get("password") or "")
        role = str(request.data.get("role") or Staff.ROLE_COORDINATOR).upper()
        if role not in {Staff.ROLE_TEACHER, Staff.ROLE_COORDINATOR, Staff.ROLE_VOLUNTEER}:
            return Response({"detail": "Invalid staff role specified."}, status=status.HTTP_400_BAD_REQUEST)
        if not username or not password:
            return Response({"detail": "Username and password are required."}, status=status.HTTP_400_BAD_REQUEST)
        if User.objects.filter(username=username).exists():
            return Response({"detail": "Username already exists."}, status=status.HTTP_400_BAD_REQUEST)

        with transaction.atomic():
            user = User.objects.create_user(
                username=username,
                email=email,
                password=password,
                first_name=full_name[:150],
                is_staff=True,
            )
            staff = Staff.objects.create(
                user=user,
                full_name=full_name,
                email=email,
                phone_number=str(request.data.get("phone") or ""),
                department=str(request.data.get("department") or ""),
                committee_name=str(request.data.get("committee_name") or ""),
                role=role,
                is_active=True,
            )
            event_ids = request.data.get("event_ids") or []
            if event_ids:
                staff.assigned_events.set(Event.objects.filter(pk__in=event_ids))

        return Response({"detail": f"Created {role} account for {username}.", "id": user.id}, status=status.HTTP_201_CREATED)


class DashboardRoleDetailView(APIView):
    permission_classes = [IsDashboardStaff]

    def patch(self, request, user_id: int):
        if not user_has_permission(request.user, "can_manage_roles"):
            return Response({"detail": "Role management permission required."}, status=status.HTTP_403_FORBIDDEN)
        target_user = get_object_or_404(User, pk=user_id)
        staff, _ = Staff.objects.get_or_create(
            user=target_user,
            defaults={"full_name": target_user.first_name or target_user.username, "email": target_user.email},
        )

        with transaction.atomic():
            if "role" in request.data:
                new_role = str(request.data["role"]).upper()
                if new_role in {Staff.ROLE_TEACHER, Staff.ROLE_COORDINATOR, Staff.ROLE_VOLUNTEER}:
                    staff.role = new_role
            if "phone" in request.data:
                staff.phone_number = str(request.data["phone"])
            if "department" in request.data:
                staff.department = str(request.data["department"])
            if "committee_name" in request.data:
                staff.committee_name = str(request.data["committee_name"])
            if "full_name" in request.data:
                staff.full_name = str(request.data["full_name"])[:150]
                target_user.first_name = staff.full_name
                target_user.save(update_fields=["first_name"])
            if "is_active" in request.data and target_user.pk != request.user.pk:
                active_flag = _parse_bool(request.data["is_active"], True)
                staff.is_active = active_flag
                target_user.is_active = active_flag
                target_user.save(update_fields=["is_active"])
            if request.data.get("new_password"):
                target_user.set_password(str(request.data["new_password"]))
                target_user.save(update_fields=["password"])
            staff.save()

            if "event_ids" in request.data:
                event_ids = request.data.get("event_ids") or []
                staff.assigned_events.set(Event.objects.filter(pk__in=event_ids))

        return Response({"detail": f"Updated staff permissions & assignments for {target_user.username}."})
