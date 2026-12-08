from rest_framework import permissions

from .models import Staff

ROLE_MAIN_ADMIN = "MAIN_ADMIN"
ROLE_PARTICIPANT = "PARTICIPANT"


def get_staff_profile(user) -> Staff | None:
    if not user or not user.is_authenticated:
        return None
    return Staff.objects.filter(user=user, is_active=True).first()


def get_user_role(user) -> str:
    if not user or not user.is_authenticated:
        return ""
    if user.is_superuser:
        return ROLE_MAIN_ADMIN
    staff = get_staff_profile(user)
    if staff:
        return staff.role
    if user.is_staff:
        return Staff.ROLE_COORDINATOR
    return ROLE_PARTICIPANT


def get_subadmin_permissions(user) -> dict:
    role = get_user_role(user)
    if role == ROLE_MAIN_ADMIN:
        return {
            "can_view_registrations": True,
            "can_create_registrations": True,
            "can_edit_registrations": True,
            "can_delete_registrations": True,
            "can_export_data": True,
            "can_manage_events": True,
            "can_manage_gallery": True,
            "can_manage_sponsors": True,
            "can_manage_schedules": True,
            "can_manage_visibility": True,
            "can_manage_roles": True,
            "can_view_audit_logs": False,
            "can_mark_winners": True,
        }
    if role in {Staff.ROLE_TEACHER, Staff.ROLE_COORDINATOR}:
        staff = get_staff_profile(user)
        return {
            "can_view_registrations": True,
            "can_create_registrations": bool(staff and staff.can_spot_register),
            "can_edit_registrations": True,
            "can_delete_registrations": False,
            "can_export_data": True,
            "can_manage_events": False,
            "can_manage_gallery": False,
            "can_manage_sponsors": False,
            "can_manage_schedules": False,
            "can_manage_visibility": False,
            "can_manage_roles": False,
            "can_view_audit_logs": False,
            "can_mark_winners": bool(staff and staff.can_mark_winners),
        }
    if role == Staff.ROLE_VOLUNTEER:
        staff = get_staff_profile(user)
        return {
            "can_view_registrations": True,
            "can_create_registrations": bool(staff and staff.can_spot_register),
            "can_edit_registrations": False,
            "can_delete_registrations": False,
            "can_export_data": False,
            "can_manage_events": False,
            "can_manage_gallery": False,
            "can_manage_sponsors": False,
            "can_manage_schedules": False,
            "can_manage_visibility": False,
            "can_manage_roles": False,
            "can_view_audit_logs": False,
            "can_mark_winners": False,
        }
    return {}


def get_scoped_event_ids_for_user(user) -> list[int] | None:
    """Return None if user sees all events, or a list of authorized Event PKs."""
    role = get_user_role(user)
    if role == ROLE_MAIN_ADMIN:
        return None
    staff = get_staff_profile(user)
    if not staff:
        return []
    return list(staff.assigned_events.values_list("id", flat=True))


def user_has_permission(user, perm_key: str) -> bool:
    perms = get_subadmin_permissions(user)
    return bool(perms.get(perm_key, False))


class IsDashboardStaff(permissions.BasePermission):
    def has_permission(self, request, view):
        if not request.user or not request.user.is_authenticated:
            return False
        return get_user_role(request.user) in {
            ROLE_MAIN_ADMIN,
            Staff.ROLE_TEACHER,
            Staff.ROLE_COORDINATOR,
            Staff.ROLE_VOLUNTEER,
        }


class IsMainAdmin(permissions.BasePermission):
    def has_permission(self, request, view):
        return bool(
            request.user
            and request.user.is_authenticated
            and get_user_role(request.user) == ROLE_MAIN_ADMIN
        )


class IsVolunteerOrStaff(permissions.BasePermission):
    def has_permission(self, request, view):
        if not request.user or not request.user.is_authenticated:
            return False
        return get_user_role(request.user) in {
            ROLE_MAIN_ADMIN,
            Staff.ROLE_TEACHER,
            Staff.ROLE_COORDINATOR,
            Staff.ROLE_VOLUNTEER,
        }


class IsAuthenticatedParticipant(permissions.BasePermission):
    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated)
