"""Firebase ID token verification helper using Google public certificates."""
import logging

from django.conf import settings
from google.auth.transport import requests as google_requests
from google.oauth2 import id_token as google_id_token

logger = logging.getLogger(__name__)
_HTTP_REQUEST = google_requests.Request()


class FirebaseVerificationError(Exception):
    def __init__(self, message: str, status_code: int = 400):
        super().__init__(message)
        self.message = message
        self.status_code = status_code


def verify_firebase_id_token(raw_id_token: str) -> dict:
    """Verify a Firebase client ID token against FIREBASE_PROJECT_ID and return claims."""
    project_id = getattr(settings, "FIREBASE_PROJECT_ID", "").strip()
    if not project_id:
        raise FirebaseVerificationError(
            "Firebase authentication is not configured on the backend yet (missing FIREBASE_PROJECT_ID). Please verify with Django Email OTP instead.",
            status_code=503,
        )

    if not raw_id_token or not raw_id_token.strip():
        raise FirebaseVerificationError("Firebase ID token is required.", status_code=400)

    try:
        claims = google_id_token.verify_firebase_token(
            raw_id_token.strip(),
            _HTTP_REQUEST,
            audience=project_id,
        )
    except Exception as exc:
        logger.warning("Firebase ID token verification failed: %s", exc)
        raise FirebaseVerificationError(
            "Invalid or expired Firebase verification token. Please verify again.",
            status_code=401,
        ) from exc

    if not claims or not claims.get("sub"):
        raise FirebaseVerificationError("Malformed Firebase token claims.", status_code=401)

    if not claims.get("email"):
        raise FirebaseVerificationError("Firebase account has no verified email claim.", status_code=400)

    if not claims.get("email_verified", False):
        raise FirebaseVerificationError(
            "Your Firebase email is not verified yet. Please click the verification link in your inbox first.",
            status_code=400,
        )

    return {
        "uid": str(claims["sub"]),
        "email": str(claims["email"]).strip().lower(),
        "email_verified": bool(claims.get("email_verified", False)),
        "name": str(claims.get("name") or "").strip(),
    }
