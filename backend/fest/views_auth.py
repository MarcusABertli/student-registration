import datetime
import secrets

from django.conf import settings
from django.contrib.auth import authenticate, get_user_model
from django.db import transaction
from django.db.models import Q
from django.utils import timezone
from rest_framework import status
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from .authentication import issue_auth_token, revoke_auth_token
from .email_service import send_otp_email
from .firebase_auth import FirebaseVerificationError, verify_firebase_id_token
from .models import EmailOTP, Participant, Registration, Staff
from .permissions import (
    ROLE_MAIN_ADMIN,
    get_scoped_event_ids_for_user,
    get_subadmin_permissions,
    get_user_role,
)
from .serializers import (
    ParticipantRegistrationPayloadSerializer,
    ParticipantSerializer,
)
from .visibility_service import compute_visibility_snapshot

User = get_user_model()


def _client_ip(request) -> str | None:
    forwarded = request.META.get("HTTP_X_FORWARDED_FOR")
    if forwarded:
        return forwarded.split(",")[0].strip()
    return request.META.get("REMOTE_ADDR")


def _unique_username_from_email(email: str) -> str:
    local = email.split("@")[0][:30] or "participant"
    base = "".join(ch for ch in local.lower() if ch.isalnum() or ch in {"_", "."}) or "participant"
    candidate = base
    idx = 1
    while User.objects.filter(username=candidate).exists():
        candidate = f"{base[:24]}{idx}"
        idx += 1
    return candidate


def resolve_or_create_participant(
    *,
    email: str,
    full_name: str = "",
    whatsapp_number: str = "",
    category: str = "",
    institution_name: str = "",
    class_course_dept: str = "",
    semester: str = "",
    auth_provider: str = Participant.AUTH_DJANGO,
    firebase_uid: str | None = None,
    email_verified: bool = True,
    id_card_file=None,
) -> tuple[User, Participant]:
    normalized_email = email.strip().lower()

    with transaction.atomic():
        participant = Participant.objects.filter(
            Q(email__iexact=normalized_email)
            | (Q(firebase_uid=firebase_uid) if firebase_uid else Q(pk__isnull=True))
        ).first()

        user = participant.user if participant and participant.user else None
        if not user:
            user = User.objects.filter(email__iexact=normalized_email).first()
        if not user:
            user = User.objects.create_user(
                username=_unique_username_from_email(normalized_email),
                email=normalized_email,
                password=None,
                first_name=(full_name or "")[:150],
            )
            user.set_unusable_password()
            user.save(update_fields=["password"])


        if not participant:
            participant = Participant.objects.create(
                user=user,
                firebase_uid=firebase_uid or None,
                full_name=full_name or user.first_name or normalized_email.split("@")[0],
                email=normalized_email,
                whatsapp_number=whatsapp_number,
                category=category or Participant.CATEGORY_COLLEGE,
                institution_name=institution_name,
                class_course_dept=class_course_dept,
                semester="" if category == Participant.CATEGORY_SCHOOL else semester,
                email_verified=email_verified,
                auth_provider=auth_provider,
            )
        else:
            changed = False
            if not participant.user:
                participant.user = user
                changed = True
            if firebase_uid and not participant.firebase_uid:
                participant.firebase_uid = firebase_uid
                changed = True
            if full_name and not participant.full_name:
                participant.full_name = full_name
                changed = True
            if whatsapp_number:
                participant.whatsapp_number = whatsapp_number
                changed = True
            if not participant.category and category:
                participant.category = category
                changed = True
            if institution_name:
                participant.institution_name = institution_name
                changed = True
            if class_course_dept:
                participant.class_course_dept = class_course_dept
                changed = True
            if participant.category == Participant.CATEGORY_SCHOOL:
                if participant.semester:
                    participant.semester = ""
                    changed = True
            elif semester:
                participant.semester = semester
                changed = True
            if email_verified and not participant.email_verified:
                participant.email_verified = True
                changed = True
            if auth_provider == Participant.AUTH_FIREBASE:
                participant.auth_provider = Participant.AUTH_FIREBASE
                changed = True
            if changed:
                participant.save()

        # Retroactively link any pre-existing unlinked registrations with matching email
        Registration.objects.filter(
            participant__isnull=True,
            is_deleted=False,
        ).filter(
            Q(leader_email__iexact=normalized_email)
        ).update(participant=participant)

        if id_card_file and not participant.id_card:
            participant.id_card.save(id_card_file.name, id_card_file, save=True)

    return user, participant


def build_session_payload(user, raw_token: str | None = None, request=None) -> dict:
    role = get_user_role(user)
    permissions = get_subadmin_permissions(user)
    scoped_event_ids = get_scoped_event_ids_for_user(user)
    participant = getattr(user, "participant_profile", None)
    registered_event_ids = []
    if participant:
        registered_event_ids = list(
            Registration.objects.filter(participant=participant, is_deleted=False)
            .values_list("event_id", flat=True)
            .distinct()
        )
    payload = {
        "user": {
            "id": user.id,
            "username": user.username,
            "email": user.email,
            "first_name": user.first_name,
            "role": role,
        },
        "role": role,
        "permissions": permissions,
        "scoped_event_ids": scoped_event_ids,
        "participant": ParticipantSerializer(participant, context={"request": request}).data if participant else None,
        "registered_event_ids": registered_event_ids,
    }
    if raw_token:
        payload["token"] = raw_token
    return payload


class HealthCheckView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        return Response({"status": "ok", "fest": settings.FEST_NAME})


class SiteConfigAndVisibilityView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        snapshot = compute_visibility_snapshot(request)
        snapshot["firebase_enabled"] = bool(getattr(settings, "FIREBASE_PROJECT_ID", ""))
        return Response(snapshot)


class OTPRequestView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        purpose = str(request.data.get("purpose") or EmailOTP.PURPOSE_REGISTER).upper()
        if purpose not in {EmailOTP.PURPOSE_REGISTER, EmailOTP.PURPOSE_LOGIN}:
            purpose = EmailOTP.PURPOSE_REGISTER

        raw_email = str(request.data.get("email") or "").strip().lower()
        pending_profile = {}

        if purpose == EmailOTP.PURPOSE_REGISTER:
            serializer = ParticipantRegistrationPayloadSerializer(data=request.data)
            serializer.is_valid(raise_exception=True)
            pending_profile = serializer.validated_data
            raw_email = pending_profile["email"]
            if Participant.objects.filter(email__iexact=raw_email).exists():
                return Response(
                    {"detail": "An account with this email is already registered. Please sign in with your existing account."},
                    status=status.HTTP_400_BAD_REQUEST,
                )
        else:
            if not raw_email:
                return Response(
                    {"detail": "Email address is required."},
                    status=status.HTTP_400_BAD_REQUEST,
                )
            existing = Participant.objects.filter(email__iexact=raw_email).first()
            if not existing:
                return Response(
                    {"detail": "No registered participant account found with this email. Please register first."},
                    status=status.HTTP_404_NOT_FOUND,
                )

        now = timezone.now()
        cooldown = getattr(settings, "OTP_RESEND_COOLDOWN_SECONDS", 45)
        recent_otp = EmailOTP.objects.filter(email=raw_email, consumed_at__isnull=True).first()
        if recent_otp:
            elapsed = (now - recent_otp.last_sent_at).total_seconds()
            if elapsed < cooldown:
                wait_seconds = int(cooldown - elapsed) + 1
                return Response(
                    {"detail": f"Please wait {wait_seconds}s before requesting a new verification code."},
                    status=status.HTTP_429_TOO_MANY_REQUESTS,
                )

        window_minutes = getattr(settings, "OTP_RATE_LIMIT_WINDOW_MINUTES", 15)
        max_requests = getattr(settings, "OTP_RATE_LIMIT_MAX_REQUESTS", 5)
        window_start = now - datetime.timedelta(minutes=window_minutes)
        recent_count = EmailOTP.objects.filter(
            email=raw_email, created_at__gte=window_start
        ).count()
        if recent_count >= max_requests:
            return Response(
                {"detail": "Too many OTP requests for this email. Please wait a few minutes before retrying."},
                status=status.HTTP_429_TOO_MANY_REQUESTS,
            )

        # Invalidate older active OTPs for this email
        EmailOTP.objects.filter(email=raw_email, consumed_at__isnull=True).update(
            consumed_at=now
        )

        expiry_minutes = getattr(settings, "OTP_EXPIRY_MINUTES", 10)
        raw_otp = f"{secrets.randbelow(900000) + 100000}"
        otp_record = EmailOTP(
            email=raw_email,
            purpose=purpose,
            pending_profile=pending_profile,
            expires_at=now + datetime.timedelta(minutes=expiry_minutes),
            max_attempts=getattr(settings, "OTP_MAX_ATTEMPTS", 5),
            last_sent_at=now,
            ip_address=_client_ip(request),
        )
        otp_record.set_otp(raw_otp)
        otp_record.save()

        sent_ok, msg = send_otp_email(raw_email, raw_otp, purpose, expiry_minutes)
        if not sent_ok:
            return Response({"detail": msg}, status=status.HTTP_503_SERVICE_UNAVAILABLE)

        return Response(
            {
                "detail": msg,
                "email": raw_email,
                "expires_in_minutes": expiry_minutes,
                "resend_cooldown_seconds": cooldown,
            },
            status=status.HTTP_200_OK,
        )


class OTPVerifyView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        raw_email = str(request.data.get("email") or "").strip().lower()
        raw_otp = str(request.data.get("otp") or "").strip()
        if not raw_email or not raw_otp:
            return Response(
                {"detail": "Email address and verification OTP code are required."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        otp_record = EmailOTP.objects.filter(
            email=raw_email, consumed_at__isnull=True
        ).first()
        if not otp_record:
            return Response(
                {"detail": "No active OTP request found. Please request a new code."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if timezone.now() >= otp_record.expires_at:
            otp_record.consumed_at = timezone.now()
            otp_record.save(update_fields=["consumed_at"])
            return Response(
                {"detail": "Verification code has expired. Please request a new one."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if otp_record.attempt_count >= otp_record.max_attempts:
            return Response(
                {"detail": "Maximum verification attempts exceeded. Please request a new OTP code."},
                status=status.HTTP_429_TOO_MANY_REQUESTS,
            )

        if not otp_record.verify_otp(raw_otp):
            otp_record.attempt_count += 1
            otp_record.save(update_fields=["attempt_count"])
            remaining = max(0, otp_record.max_attempts - otp_record.attempt_count)
            return Response(
                {"detail": f"Invalid OTP code. {remaining} attempt(s) remaining."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        profile_data = otp_record.pending_profile if isinstance(otp_record.pending_profile, dict) else {}
        if otp_record.purpose == EmailOTP.PURPOSE_LOGIN and not profile_data:
            existing = Participant.objects.filter(email__iexact=raw_email).first()
            if not existing:
                return Response(
                    {"detail": "Participant profile not found. Please register again."},
                    status=status.HTTP_404_NOT_FOUND,
                )
            user, participant = resolve_or_create_participant(
                email=raw_email,
                auth_provider=Participant.AUTH_DJANGO,
                email_verified=True,
            )
        else:
            # Allow updated profile fields on verify only if complete
            merged = {
                "full_name": request.data.get("full_name") or profile_data.get("full_name", ""),
                "email": raw_email,
                "whatsapp_number": request.data.get("whatsapp_number") or profile_data.get("whatsapp_number", ""),
                "category": request.data.get("category") or profile_data.get("category", Participant.CATEGORY_COLLEGE),
                "institution_name": request.data.get("institution_name") or profile_data.get("institution_name", ""),
                "class_course_dept": request.data.get("class_course_dept") or profile_data.get("class_course_dept", ""),
                "semester": request.data.get("semester") if "semester" in request.data else profile_data.get("semester", ""),
            }
            serializer = ParticipantRegistrationPayloadSerializer(data=merged)
            serializer.is_valid(raise_exception=True)
            v = serializer.validated_data
            user, participant = resolve_or_create_participant(
                email=v["email"],
                full_name=v["full_name"],
                whatsapp_number=v["whatsapp_number"],
                category=v["category"],
                institution_name=v["institution_name"],
                class_course_dept=v["class_course_dept"],
                semester=v["semester"],
                auth_provider=Participant.AUTH_DJANGO,
                email_verified=True,
            )

        otp_record.consumed_at = timezone.now()
        otp_record.save(update_fields=["consumed_at"])

        raw_token, _ = issue_auth_token(user, label="participant-otp")
        return Response(build_session_payload(user, raw_token), status=status.HTTP_200_OK)


class FirebaseAuthVerifyView(APIView):
    permission_classes = [AllowAny]
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    def post(self, request):
        id_token = request.data.get("id_token") or ""
        try:
            claims = verify_firebase_id_token(id_token)
        except FirebaseVerificationError as err:
            return Response({"detail": err.message}, status=err.status_code)

        email = claims["email"]
        existing = Participant.objects.filter(
            Q(firebase_uid=claims["uid"]) | Q(email__iexact=email)
        ).first()
        auth_mode = str(request.data.get("auth_mode") or "").strip().lower()
        requested_name = str(request.data.get("full_name") or "").strip()

        if existing:
            name_differs = bool(
                requested_name
                and existing.full_name
                and requested_name.lower() != existing.full_name.strip().lower()
            )
            if auth_mode == "register":
                if name_differs:
                    return Response(
                        {
                            "detail": (
                                f"This email ({email}) is already registered under another name "
                                f"({existing.full_name}). You cannot create a new registration with the same email "
                                "and a different name. Use 'Existing Account' to sign in."
                            )
                        },
                        status=status.HTTP_400_BAD_REQUEST,
                    )
                return Response(
                    {
                        "detail": (
                            f"An account with {email} is already registered. "
                            "Please switch to 'Existing Account' and click Sign with Google."
                        )
                    },
                    status=status.HTTP_400_BAD_REQUEST,
                )
            if auth_mode != "login" and name_differs:
                return Response(
                    {
                        "detail": (
                            f"This email ({email}) is already registered under a different name "
                            f"({existing.full_name})."
                        )
                    },
                    status=status.HTTP_400_BAD_REQUEST,
                )
        elif auth_mode == "login":
            return Response(
                {
                    "detail": (
                        "No registered participant account was found for this Google email. "
                        "Please select 'New Registration', enter your School / College details, and Sign with Google first."
                    )
                },
                status=status.HTTP_404_NOT_FOUND,
            )

        institution_keys = (
            "category",
            "institution_name",
            "class_course_dept",
            "school_name",
            "student_class",
            "college_name",
            "department",
            "semester",
        )
        has_institution_payload = any(
            str(request.data.get(k) or "").strip() for k in institution_keys
        )

        if auth_mode == "register" or (not existing and has_institution_payload) or (existing and auth_mode != "login" and has_institution_payload):
            payload = {
                "full_name": request.data.get("full_name") or (existing.full_name if existing else claims["name"]),
                "email": email,
                "whatsapp_number": request.data.get("whatsapp_number") or (existing.whatsapp_number if existing else ""),
                "category": request.data.get("category") or (existing.category if existing else ""),
                "institution_name": request.data.get("institution_name") or (existing.institution_name if existing else ""),
                "class_course_dept": request.data.get("class_course_dept") or (existing.class_course_dept if existing else ""),
                "school_name": request.data.get("school_name") or "",
                "student_class": request.data.get("student_class") or "",
                "college_name": request.data.get("college_name") or "",
                "department": request.data.get("department") or "",
                "semester": (
                    request.data.get("semester")
                    if "semester" in request.data
                    else (existing.semester if existing else "")
                ),
            }
            serializer = ParticipantRegistrationPayloadSerializer(data=payload)
            serializer.is_valid(raise_exception=True)
            v = serializer.validated_data
            id_card_file = request.FILES.get("id_card")
            user, _participant = resolve_or_create_participant(
                email=email,
                full_name=v["full_name"],
                whatsapp_number=v["whatsapp_number"],
                category=v["category"],
                institution_name=v["institution_name"],
                class_course_dept=v["class_course_dept"],
                semester=v["semester"],
                auth_provider=Participant.AUTH_FIREBASE,
                firebase_uid=claims["uid"],
                email_verified=True,
                id_card_file=id_card_file,
            )
        else:
            raw_full_name = requested_name[:150]
            raw_whatsapp = str(request.data.get("whatsapp_number") or "").strip()[:25]
            if raw_whatsapp:
                digits = "".join(ch for ch in raw_whatsapp if ch.isdigit())
                if not (10 <= len(digits) <= 15):
                    return Response(
                        {"whatsapp_number": ["Enter a valid 10 to 15 digit WhatsApp number."]},
                        status=status.HTTP_400_BAD_REQUEST,
                    )
            user, _participant = resolve_or_create_participant(
                email=email,
                full_name=(existing.full_name if existing and existing.full_name else raw_full_name or claims["name"] or email.split("@")[0]),
                whatsapp_number=(existing.whatsapp_number if existing and existing.whatsapp_number else raw_whatsapp),
                auth_provider=Participant.AUTH_FIREBASE,
                firebase_uid=claims["uid"],
                email_verified=True,
            )

        raw_token, _ = issue_auth_token(user, label="participant-firebase")
        return Response(build_session_payload(user, raw_token, request=request), status=status.HTTP_200_OK)


class StaffLoginView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        identifier = str(
            request.data.get("identifier") or request.data.get("username") or request.data.get("email") or ""
        ).strip()
        password = str(request.data.get("password") or "")
        if not identifier or not password:
            return Response(
                {"detail": "Username/email and password are required."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        user = authenticate(request, username=identifier, password=password)
        if not user:
            candidate = User.objects.filter(email__iexact=identifier).first()
            if candidate:
                user = authenticate(request, username=candidate.username, password=password)

        if not user or not user.is_active:
            return Response(
                {"detail": "Invalid credentials or account inactive."},
                status=status.HTTP_401_UNAUTHORIZED,
            )

        role = get_user_role(user)
        if role not in {
            ROLE_MAIN_ADMIN,
            Staff.ROLE_TEACHER,
            Staff.ROLE_COORDINATOR,
            Staff.ROLE_VOLUNTEER,
        }:
            return Response(
                {"detail": "Participants should sign in from the Hero Registration / Account modal."},
                status=status.HTTP_403_FORBIDDEN,
            )

        staff_profile = getattr(user, "staff_profile", None)
        if staff_profile and not staff_profile.is_active:
            return Response(
                {"detail": "Staff role access has been suspended by Main Administrator."},
                status=status.HTTP_403_FORBIDDEN,
            )

        raw_token, _ = issue_auth_token(user, label=f"staff-{role.lower()}")
        return Response(build_session_payload(user, raw_token), status=status.HTTP_200_OK)


class LogoutView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        auth_header = request.META.get("HTTP_AUTHORIZATION", "")
        parts = auth_header.split()
        if len(parts) == 2 and parts[0].lower() in {"bearer", "token"}:
            revoke_auth_token(parts[1])
        return Response({"detail": "Signed out cleanly."})


class CurrentSessionView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        return Response(build_session_payload(request.user))

    def patch(self, request):
        participant = getattr(request.user, "participant_profile", None)
        if not participant:
            return Response(
                {"detail": "No participant profile linked to this account."},
                status=status.HTTP_404_NOT_FOUND,
            )
        serializer = ParticipantSerializer(
            participant, data=request.data, partial=True
        )
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(build_session_payload(request.user))
