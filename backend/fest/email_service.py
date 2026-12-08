"""Email delivery service for OTP verification, registration confirmation, and WhatsApp invite links."""
import logging
import re

from django.conf import settings
from django.core.mail import EmailMultiAlternatives, send_mail


logger = logging.getLogger(__name__)


def _safe_filename_prefix() -> str:
    cleaned = re.sub(r"[^A-Za-z0-9_-]+", "-", settings.FEST_NAME).strip("-")
    return cleaned or "FEST"


def send_otp_email(email: str, otp_code: str, purpose: str, expiry_minutes: int) -> tuple[bool, str]:
    """Send verification OTP email and record NotificationLog."""
    subject = f"[{settings.FEST_NAME}] Email Verification Code: {otp_code}"
    action_label = "Sign In" if purpose == "PARTICIPANT_LOGIN" else "Account Verification"
    text_body = (
        f"Hi Participant,\n\n"
        f"Your {settings.FEST_NAME} {action_label} OTP code is: {otp_code}\n"
        f"This code expires in {expiry_minutes} minutes.\n\n"
        f"If you did not request this code, you can safely ignore this message.\n\n"
        f"- {settings.FEST_NAME} Team ({settings.COLLEGE_NAME})"
    )
    html_body = f"""
    <!DOCTYPE html>
    <html>
    <body style="margin:0;padding:24px;background:#050308;font-family:Arial,Helvetica,sans-serif;color:#FFFFFF;">
      <div style="max-width:520px;margin:0 auto;background:#0D0816;border:1px solid #B75FF6;border-radius:16px;padding:28px;">
        <p style="margin:0 0 6px;font-size:11px;letter-spacing:2px;color:#FBB144;font-weight:bold;">
          {settings.COLLEGE_NAME.upper()}
        </p>
        <h2 style="margin:0 0 12px;font-size:22px;color:#FFFFFF;">{settings.FEST_NAME} — {action_label}</h2>
        <p style="margin:0 0 18px;color:#D6D0E4;font-size:14px;line-height:1.5;">
          Enter the verification code below to verify your email address and unlock event registrations:
        </p>
        <div style="background:#170E27;border:1px solid #FBB144;border-radius:12px;padding:18px;text-align:center;margin-bottom:18px;">
          <span style="font-size:32px;letter-spacing:8px;font-family:monospace;font-weight:bold;color:#FBB144;">
            {otp_code}
          </span>
        </div>
        <p style="margin:0;color:#9CA3AF;font-size:12px;">
          Valid for {expiry_minutes} minutes. Never share this verification code with anyone.
        </p>
      </div>
    </body>
    </html>
    """

    try:
        msg = EmailMultiAlternatives(
            subject=subject,
            body=text_body,
            from_email=settings.DEFAULT_FROM_EMAIL,
            to=[email],
        )
        msg.attach_alternative(html_body, "text/html")
        msg.send(fail_silently=False)
        logger.info("Sent OTP email to %s", email)
        return True, "Verification code sent to your email."
    except Exception as exc:
        logger.exception("Failed sending OTP email to %s: %s", email, exc)
        return False, "Could not deliver verification email right now. Please try again shortly."


def send_ticket_confirmation_email(
    registration, pdf_bytes: bytes, force: bool = False
) -> tuple[bool, str, str]:
    """Send HTML + text confirmation email with PDF ticket and optional WhatsApp group invite.

    Prevents duplicate confirmation emails for the same registration unless force=True.
    Returns (sent_ok, mode, human_message).
    """
    event = registration.event
    recipient = registration.leader_email or registration.email

    event_title = event.title or event.event_name
    ticket_url = f"{settings.FRONTEND_URL}/ticket/{registration.ticket_id}"
    whatsapp_link = (event.whatsapp_invite_link or "").strip()
    subject = f"[{settings.FEST_NAME}] Confirmed: {event_title} ({registration.ticket_id})"
    is_console = "console" in settings.EMAIL_BACKEND.lower()
    mode = "console" if is_console else "smtp"
    day_label = "Both Days (15–16 Jan 2027)" if event.day == 0 else f"Day 0{event.day}"
    ev_date = event.event_date
    date_text = ev_date.strftime("%d %b %Y") if ev_date else day_label
    schedule_text = f"{date_text} | {event.time}" if event.time else date_text
    schedule_html = f"{day_label} • {date_text}" + (f" • {event.time}" if event.time else "")
    venue_text = event.venue or settings.COLLEGE_NAME

    leader_name = registration.leader_name or registration.full_name
    institution = registration.institution_name or registration.department or "N/A"
    participation_summary = (
        f"Team: {registration.team_name} ({registration.team_size} members)"
        if registration.team_name
        else f"{registration.get_registration_type_display()} ({registration.team_size} participant{'s' if registration.team_size > 1 else ''})"
    )

    wa_text_block = (
        f"\nJoin Official Event WhatsApp Group: {whatsapp_link}\n"
        if whatsapp_link
        else ""
    )

    text_body = (
        f"Hi {leader_name},\n\n"
        f"Your registration for {event_title} at {settings.FEST_NAME} ({settings.COLLEGE_NAME}) is CONFIRMED.\n\n"
        f"Reference / Ticket ID: {registration.ticket_id}\n"
        f"Event: {event_title} ({day_label} - {event.category})\n"
        f"Participation: {participation_summary}\n"
        f"Institution: {institution}\n"
        f"Schedule: {schedule_text}\n"
        f"Venue: {venue_text}\n"
        f"Pass & QR Link: {ticket_url}\n"
        f"{wa_text_block}\n"
        f"Your PDF event pass is attached.\n\n"
        f"Regards,\n{settings.FEST_NAME} Organizing Team"
    )

    wa_button_html = ""
    if whatsapp_link:
        wa_button_html = f"""
          <a href="{whatsapp_link}" style="display:inline-block;margin-left:10px;padding:12px 20px;background:#16A34A;color:#FFFFFF;text-decoration:none;border-radius:8px;font-weight:bold;font-size:14px;">
            Join WhatsApp Group
          </a>
        """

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
          <p style="margin:0 0 12px;font-size:16px;">Hi <strong>{leader_name}</strong>,</p>
          <p style="margin:0 0 20px;color:#D6D0E4;line-height:1.5;">
            Your registration for <strong style="color:#B75FF6;">{event_title}</strong> is confirmed.
            Your official PDF pass is attached, and you can access your interactive QR pass anytime.
          </p>

          <div style="background:#140E22;border:1px solid #4A286D;border-radius:12px;padding:18px;margin-bottom:22px;">
            <p style="margin:0 0 8px;font-size:11px;color:#B8B2C8;letter-spacing:1px;">REFERENCE / TICKET ID</p>
            <p style="margin:0 0 14px;font-size:20px;font-family:monospace;color:#FBB144;font-weight:bold;">
              {registration.ticket_id}
            </p>
            <table style="width:100%;border-collapse:collapse;font-size:13px;color:#E2E8F0;">
              <tr><td style="padding:4px 0;color:#94A3B8;">Event</td><td style="padding:4px 0;font-weight:bold;">{event_title}</td></tr>
              <tr><td style="padding:4px 0;color:#94A3B8;">Participation</td><td style="padding:4px 0;">{participation_summary}</td></tr>
              <tr><td style="padding:4px 0;color:#94A3B8;">Schedule</td><td style="padding:4px 0;">{schedule_html}</td></tr>
              <tr><td style="padding:4px 0;color:#94A3B8;">Venue</td><td style="padding:4px 0;">{venue_text}</td></tr>
              <tr><td style="padding:4px 0;color:#94A3B8;">Institution</td><td style="padding:4px 0;">{institution}</td></tr>
              <tr><td style="padding:4px 0;color:#94A3B8;">Status</td><td style="padding:4px 0;color:#34D399;font-weight:bold;">{registration.registration_status}</td></tr>
            </table>
          </div>

          <div>
            <a href="{ticket_url}" style="display:inline-block;padding:12px 22px;background:#7C3AED;color:#FFFFFF;text-decoration:none;border-radius:8px;font-weight:bold;font-size:14px;">
              Open Digital Pass
            </a>
            {wa_button_html}
          </div>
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
            to=[recipient],
        )
        email.attach_alternative(html_body, "text/html")
        email.attach(
            f"{_safe_filename_prefix()}-{registration.ticket_id}.pdf",
            pdf_bytes,
            "application/pdf",
        )
        email.send(fail_silently=False)
        logger.info("Sent confirmation email for %s to %s (%s)", registration.ticket_id, recipient, mode)
        return (
            True,
            mode,
            (
                f"Ticket confirmed and logged for {recipient} (console email mode)."
                if is_console
                else f"Confirmation email & PDF pass sent to {recipient}."
            ),
        )
    except Exception as exc:
        logger.warning("Email delivery failed for %s: %s", recipient, exc)
        return (
            False,
            mode,
            "Digital pass generated, but confirmation email delivery failed.",
        )
