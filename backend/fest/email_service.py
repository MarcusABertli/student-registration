"""Email delivery service for event registration confirmation and PDF ticket attachment."""
import logging
import re

from django.conf import settings
from django.core.mail import EmailMultiAlternatives

logger = logging.getLogger(__name__)


def _safe_filename_prefix() -> str:
    cleaned = re.sub(r"[^A-Za-z0-9_-]+", "-", settings.FEST_NAME).strip("-")
    return cleaned or "FEST"


def send_ticket_confirmation_email(registration, pdf_bytes: bytes) -> tuple[bool, str, str]:
    """Send an HTML + text confirmation email with the event-specific PDF pass attached.

    Returns (sent_ok, mode, human_message).
    """
    event = registration.event
    ticket_url = f"{settings.FRONTEND_URL}/ticket/{registration.ticket_id}"
    subject = f"[{settings.FEST_NAME}] Confirmed: {event.event_name} ({registration.ticket_id})"
    is_console = "console" in settings.EMAIL_BACKEND.lower()
    mode = "console" if is_console else "smtp"
    day_label = "Both Days" if event.day == 0 else f"Day {event.day}"
    date_text = event.date.strftime("%d %b %Y") if event.date else day_label
    schedule_text = f"{date_text} | {event.time}" if event.time else date_text
    schedule_html = f"{day_label} • {date_text}" + (f" • {event.time}" if event.time else "")
    venue_text = event.venue or settings.COLLEGE_NAME

    text_body = (
        f"Hi {registration.full_name},\n\n"
        f"Your registration for {event.event_name} at {settings.FEST_NAME} ({settings.COLLEGE_NAME}) is CONFIRMED.\n\n"
        f"Ticket ID: {registration.ticket_id}\n"
        f"Event: {event.event_name} ({day_label} - {event.category})\n"
        f"Schedule: {schedule_text}\n"
        f"Venue: {venue_text}\n"
        f"Department: {registration.department}\n\n"
        f"View your live digital pass anytime: {ticket_url}\n"
        f"Your PDF event pass is attached to this email.\n\n"
        f"See you in the arena,\n"
        f"{settings.FEST_NAME} Organizing Team"
    )

    html_body = f"""
    <!DOCTYPE html>
    <html>
    <body style="margin:0;padding:24px;background-color:#000000;font-family:Arial,Helvetica,sans-serif;color:#FFFFFF;">
      <div style="max-width:600px;margin:0 auto;background:#0C0814;border:1px solid #B75FF6;border-radius:16px;overflow:hidden;">
        <div style="padding:24px 28px;background:linear-gradient(135deg,#160E24,#251040);border-bottom:1px solid #B75FF6;">
          <p style="margin:0;font-size:11px;letter-spacing:2px;color:#FBB144;font-weight:bold;">
            {settings.COLLEGE_NAME.upper()} PRESENTS
          </p>
          <h1 style="margin:6px 0 4px;font-size:26px;color:#FFFFFF;">{settings.FEST_NAME}</h1>
          <p style="margin:0;font-size:12px;letter-spacing:1.5px;color:#EACDFF;font-weight:bold;">
            {settings.FEST_TAGLINE}
          </p>
        </div>

        <div style="padding:28px;">
          <p style="margin:0 0 12px;font-size:16px;">Hi <strong>{registration.full_name}</strong>,</p>
          <p style="margin:0 0 20px;color:#D6D0E4;line-height:1.5;">
            Your slot for <strong style="color:#B75FF6;">{event.event_name}</strong> is locked in.
            Your official PDF pass is attached to this email, and you can also view your interactive pass online.
          </p>

          <div style="background:#140E22;border:1px solid #4A286D;border-radius:12px;padding:18px;margin-bottom:22px;">
            <p style="margin:0 0 8px;font-size:11px;color:#B8B2C8;letter-spacing:1px;">UNIQUE TICKET ID</p>
            <p style="margin:0 0 14px;font-size:20px;font-family:monospace;color:#FBB144;font-weight:bold;">
              {registration.ticket_id}
            </p>
            <table style="width:100%;border-collapse:collapse;font-size:13px;color:#E2E8F0;">
              <tr><td style="padding:4px 0;color:#94A3B8;">Event</td><td style="padding:4px 0;font-weight:bold;">{event.event_name}</td></tr>
              <tr><td style="padding:4px 0;color:#94A3B8;">Schedule</td><td style="padding:4px 0;">{schedule_html}</td></tr>
              <tr><td style="padding:4px 0;color:#94A3B8;">Venue</td><td style="padding:4px 0;">{venue_text}</td></tr>
              <tr><td style="padding:4px 0;color:#94A3B8;">Department</td><td style="padding:4px 0;">{registration.department}</td></tr>
              <tr><td style="padding:4px 0;color:#94A3B8;">Status</td><td style="padding:4px 0;color:#34D399;font-weight:bold;">{registration.registration_status}</td></tr>
            </table>
          </div>

          <a href="{ticket_url}" style="display:inline-block;padding:12px 22px;background:#7C3AED;color:#FFFFFF;text-decoration:none;border-radius:8px;font-weight:bold;font-size:14px;">
            Open Digital Pass
          </a>
        </div>
      </div>
    </body>
    </html>
    """

    try:
        email = EmailMultiAlternatives(
            subject=subject,
            body=text_body,
            from_email=settings.DEFAULT_FROM_EMAIL,
            to=[registration.email],
        )
        email.attach_alternative(html_body, "text/html")
        email.attach(
            f"{_safe_filename_prefix()}-{registration.ticket_id}.pdf",
            pdf_bytes,
            "application/pdf",
        )
        email.send(fail_silently=False)
        if is_console:
            return (
                True,
                mode,
                "Email logged to backend console (configure SMTP in backend/.env to deliver to real inboxes).",
            )
        return True, mode, f"Confirmation email sent to {registration.email}."
    except Exception as exc:
        logger.warning("Failed to send ticket confirmation email for %s: %s", registration.ticket_id, exc)
        return False, mode, str(exc)
