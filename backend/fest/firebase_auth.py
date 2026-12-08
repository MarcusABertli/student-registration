"""Firebase ID token verification helper using Google public certificates."""
import logging

from django.conf import settings
from google.auth import exceptions as google_exceptions
from google.auth.transport import requests as google_requests
from google.oauth2 import id_token as google_id_token

logger = logging.getLogger(__name__)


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
            google_requests.Request(),
            audience=project_id,
            clock_skew_in_seconds=60,
        )
    except google_exceptions.TransportError as exc:
        logger.warning("Firebase certificate fetch failed: %s", exc)
        raise FirebaseVerificationError(
            "Unable to reach Google servers to verify Firebase sign-in. Ensure the backend has internet access and restart the server.",
            status_code=503,
        ) from exc
    except Exception as exc:
        logger.warning("Firebase ID token verification failed: %s", exc)
        err_lower = str(exc).lower()
        if "wrong audience" in err_lower or "wrong issuer" in err_lower:
            detail = (
                "Firebase project mismatch: backend FIREBASE_PROJECT_ID does not match "
                "the frontend Firebase project. Verify backend/.env and restart Django."
            )
        elif "too early" in err_lower or "expired" in err_lower or "clock" in err_lower:
            detail = (
                "Firebase token is expired or your computer clock is out of sync. "
                "Please sync your system time and try signing in again."
            )
        else:
            detail = "Invalid or expired Firebase verification token. Please verify again."
        raise FirebaseVerificationError(detail, status_code=401) from exc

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
