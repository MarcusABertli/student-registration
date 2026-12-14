import datetime
import hashlib
import secrets

from django.utils import timezone
from rest_framework import authentication, exceptions

from .models import AuthToken


def hash_token(raw_token: str) -> str:
    return hashlib.sha256(raw_token.encode("utf-8")).hexdigest()


def issue_auth_token(user, label: str = "web", ttl_days: int = 30) -> tuple[str, AuthToken]:
    raw_token = secrets.token_urlsafe(48)
    token_obj = AuthToken.objects.create(
        user=user,
        token_hash=hash_token(raw_token),
        label=label[:64],
        expires_at=timezone.now() + datetime.timedelta(days=ttl_days),
    )
    return raw_token, token_obj


def revoke_auth_token(raw_token: str) -> bool:
    if not raw_token:
        return False
    deleted, _ = AuthToken.objects.filter(token_hash=hash_token(raw_token)).delete()
    return deleted > 0


class BearerTokenAuthentication(authentication.BaseAuthentication):
    keyword = "Bearer"

    def authenticate_header(self, request):
        return self.keyword

    def authenticate(self, request):
        auth_header = authentication.get_authorization_header(request).decode("utf-8")
        if not auth_header:
            return None

        parts = auth_header.split()
        if len(parts) != 2 or parts[0].lower() not in {"bearer", "token"}:
            return None

        raw_token = parts[1].strip()
        if not raw_token:
            return None

        token_obj = (
            AuthToken.objects.select_related("user")
            .filter(token_hash=hash_token(raw_token))
            .first()
        )
        if not token_obj:
            raise exceptions.AuthenticationFailed("Invalid or revoked access token.")
        if token_obj.is_expired():
            token_obj.delete()
            raise exceptions.AuthenticationFailed("Session token expired. Please sign in again.")
        if not token_obj.user.is_active:
            raise exceptions.AuthenticationFailed("Account is deactivated.")

        staff_profile = getattr(token_obj.user, "staff_profile", None)
        if staff_profile and not staff_profile.is_active:
            raise exceptions.AuthenticationFailed("Account role access is suspended.")

        now = timezone.now()
        if not token_obj.last_used_at or (now - token_obj.last_used_at).total_seconds() > 180:
            AuthToken.objects.filter(pk=token_obj.pk).update(last_used_at=now)

        return (token_obj.user, token_obj)
