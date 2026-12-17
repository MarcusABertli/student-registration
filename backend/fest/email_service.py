"""Email delivery service for OTP verification, Doomsday digital pass confirmation, and WhatsApp invite links."""
from email.mime.image import MIMEImage
from html import escape
import logging
import re

from django.conf import settings
from django.core.mail import EmailMultiAlternatives, SafeMIMEMultipart


logger = logging.getLogger(__name__)


class _DoomsdayEmailMessage(EmailMultiAlternatives):
    """EmailMultiAlternatives supporting inline CID images inside multipart/related."""

    def __init__(self, *args, inline_images=None, **kwargs):
        super().__init__(*args, **kwargs)
        self.inline_images = inline_images or []

    def _create_alternatives(self, msg):
        if not self.inline_images or not self.alternatives:
            return super()._create_alternatives(msg)
        encoding = self.encoding or settings.DEFAULT_CHARSET
        body_msg = msg
        alt_msg = SafeMIMEMultipart(_subtype=self.alternative_subtype, encoding=encoding)
        if self.body:
            alt_msg.attach(body_msg)
        for alternative in self.alternatives:
            part = self._create_mime_attachment(alternative.content, alternative.mimetype)
            if alternative.mimetype == "text/html":
                related = SafeMIMEMultipart(_subtype="related", encoding=encoding)
                related.attach(part)
                for cid, img_bytes, filename in self.inline_images:
                    img = MIMEImage(img_bytes, _subtype="png")
                    img.add_header("Content-ID", f"<{cid}>")
                    img.add_header("Content-Disposition", "inline", filename=filename)
                    related.attach(img)
                alt_msg.attach(related)
            else:
                alt_msg.attach(part)
        return alt_msg


def _safe_filename_prefix() -> str:
    cleaned = re.sub(r"[^A-Za-z0-9_-]+", "-", settings.FEST_NAME).strip("-")
    return cleaned or "FEST"


def send_otp_email(email: str, otp_code: str, purpose: str, expiry_minutes: int) -> tuple[bool, str]:
    """Send Doomsday-themed verification OTP email."""
    subject = f"[{settings.FEST_NAME}] Email Verification Code: {otp_code}"
    action_label = "Sign In" if purpose == "PARTICIPANT_LOGIN" else "Account Verification"
    fest_name_html = escape(settings.FEST_NAME)
    college_html = escape(settings.COLLEGE_NAME.upper())
    action_html = escape(action_label)
    otp_html = escape(otp_code)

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
    <body style="margin:0;padding:24px;background-color:#000000;font-family:Arial,Helvetica,sans-serif;color:#EAFFF6;">
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#000000;">
        <tr>
          <td align="center">
            <table role="presentation" width="540" cellspacing="0" cellpadding="0" border="0" style="max-width:540px;width:100%;background-color:#030F0A;border:1px solid #00B473;border-top:3px solid #00FF9C;border-radius:6px;overflow:hidden;">
              <tr>
                <td style="padding:22px 26px;background-color:#04140F;border-bottom:1px solid #083B2A;">
                  <p style="margin:0 0 6px;font-family:'Courier New',Courier,monospace;font-size:11px;letter-spacing:2.5px;color:#00FF9C;font-weight:bold;">
                    {college_html} // SECURITY CLEARANCE
                  </p>
                  <h2 style="margin:0;font-size:22px;letter-spacing:1px;color:#EAFFF6;text-transform:uppercase;">
                    {fest_name_html} &mdash; {action_html}
                  </h2>
                </td>
              </tr>
              <tr>
                <td style="padding:26px;">
                  <p style="margin:0 0 18px;color:#AEBBB5;font-size:14px;line-height:1.55;">
                    Enter the verification code below to confirm your email identity and unlock {fest_name_html} registrations:
                  </p>
                  <div style="background-color:#020806;border:1px solid #0B5E40;border-left:4px solid #00FF9C;border-radius:4px;padding:18px;text-align:center;margin-bottom:18px;">
                    <span style="font-size:32px;letter-spacing:8px;font-family:'Courier New',Courier,monospace;font-weight:bold;color:#00FF9C;">
                      {otp_html}
                    </span>
                  </div>
                  <p style="margin:0;color:#9DFFD6;font-family:'Courier New',Courier,monospace;font-size:12px;line-height:1.5;">
                    VALID FOR {expiry_minutes} MINUTES // DO NOT SHARE THIS CREDENTIAL
                  </p>
                </td>
              </tr>
            </table>
          </td>
        </tr>
      </table>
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
    """Send Doomsday-themed HTML + text confirmation email with inline QR pass, PDF ticket, and WhatsApp invite."""
    event = registration.event
    recipient = registration.leader_email or registration.email

    event_title = event.title or event.event_name
    ticket_url = f"{settings.FRONTEND_URL}/ticket/{registration.ticket_id}"
    whatsapp_link = (event.whatsapp_invite_link or "").strip()
    subject = f"[{settings.FEST_NAME}] Confirmed Pass: {event_title} ({registration.ticket_id})"
    is_console = "console" in settings.EMAIL_BACKEND.lower()
    mode = "console" if is_console else "smtp"
    day_label = "Both Days (15–16 Jan 2027)" if event.day == 0 else f"Day 0{event.day}"
    ev_date = event.event_date
    date_text = ev_date.strftime("%d %b %Y") if ev_date else (event.date_display or day_label)
    schedule_text = f"{date_text} | {event.time}" if event.time else date_text
    schedule_html = f"{escape(day_label)} &bull; {escape(date_text)}" + (
        f" &bull; {escape(event.time)}" if event.time else ""
    )
    venue_text = event.venue or settings.COLLEGE_NAME

    leader_name = registration.leader_name or registration.full_name
    institution = registration.institution_name or "N/A"
    class_dept = registration.class_course_dept or ""
    sem_suffix = f" • Sem {registration.semester}" if registration.semester else ""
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
        f"Your official PDF event pass is attached.\n\n"
        f"Regards,\n{settings.FEST_NAME} Organizing Team"
    )

    inline_images = []
    if registration.qr_code:
        try:
            registration.qr_code.open("rb")
            qr_bytes = registration.qr_code.read()
            registration.qr_code.close()
            if qr_bytes:
                inline_images.append(("ticket_qr", qr_bytes, f"{registration.ticket_id}-qr.png"))
        except Exception:
            pass

    qr_block_html = ""
    if inline_images:
        qr_block_html = """
          <td width="156" align="center" valign="middle" style="padding:12px 12px 10px 12px;background-color:#04140F;border-left:1px solid #083B2A;">
            <div style="background-color:#FFFFFF;padding:6px;border-radius:4px;border:1px solid #00FF9C;display:inline-block;">
              <img src="cid:ticket_qr" alt="Event Entry QR Code" width="124" height="124" style="display:block;width:124px;height:124px;border:0;" />
            </div>
            <p style="margin:8px 0 0;font-family:'Courier New',Courier,monospace;font-size:9px;font-weight:bold;letter-spacing:1.2px;color:#00FF9C;text-transform:uppercase;">
              SCAN AT ARENA ENTRY
            </p>
          </td>
        """

    members = registration.team_members if isinstance(registration.team_members, list) else []
    roster_html = ""
    if members:
        roster_items = []
        for idx, member in enumerate(members[:10], start=2):
            m_name = member.get("name", "") if isinstance(member, dict) else str(member)
            m_extra = ""
            if isinstance(member, dict) and (member.get("class_course_dept") or member.get("semester")):
                parts = [p for p in [member.get("class_course_dept"), member.get("semester")] if p]
                m_extra = f" ({' · '.join(parts)})"
            if m_name:
                roster_items.append(
                    f'<span style="display:inline-block;margin:3px 6px 3px 0;padding:4px 8px;background-color:#020806;border:1px solid #083B2A;border-radius:3px;font-size:11px;color:#EAFFF6;">'
                    f"{idx}. {escape(str(m_name))}{escape(m_extra)}</span>"
                )
        if roster_items:
            roster_html = f"""
              <div style="background-color:#020806;border:1px solid #083B2A;border-left:3px solid #00FF9C;border-radius:4px;padding:12px 14px;margin-bottom:20px;">
                <p style="margin:0 0 6px;font-family:'Courier New',Courier,monospace;font-size:10px;font-weight:bold;letter-spacing:1.4px;color:#00FF9C;text-transform:uppercase;">
                  TEAM ROSTER ({len(roster_items)} ADDITIONAL)
                </p>
                <div>{''.join(roster_items)}</div>
              </div>
            """

    class_row_html = ""
    if class_dept:
        class_row_html = (
            f'<tr><td style="padding:7px 0;border-bottom:1px solid #083B2A;color:#AEBBB5;">Class / Dept</td>'
            f'<td style="padding:7px 0;border-bottom:1px solid #083B2A;color:#EAFFF6;">{escape(class_dept + sem_suffix)}</td></tr>'
        )

    tx_row_html = ""
    if registration.transaction_id:
        tx_row_html = (
            f'<tr><td style="padding:7px 0;border-bottom:1px solid #083B2A;color:#AEBBB5;">Transaction ID</td>'
            f'<td style="padding:7px 0;border-bottom:1px solid #083B2A;font-family:\'Courier New\',Courier,monospace;color:#9DFFD6;">'
            f"{escape(registration.transaction_id)} &bull; {escape(registration.payment_status)}</td></tr>"
        )

    wa_button_html = ""
    if whatsapp_link:
        wa_button_html = f"""
          <td style="padding-left:10px;" valign="top">
            <a href="{escape(whatsapp_link, quote=True)}" style="display:inline-block;padding:12px 20px;background-color:#064E3B;border:1px solid #00FF9C;color:#EAFFF6;text-decoration:none;border-radius:3px;font-family:'Courier New',Courier,monospace;font-weight:bold;font-size:12px;letter-spacing:1.2px;text-transform:uppercase;">
              Join WhatsApp Group
            </a>
          </td>
        """

    html_body = f"""
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8" />
      <meta name="viewport" content="width=device-width,initial-scale=1" />
      <meta name="color-scheme" content="light dark" />
      <meta name="supported-color-schemes" content="light dark" />
      <style>
        :root {{ color-scheme: light dark; supported-color-schemes: light dark; }}
        @media (prefers-color-scheme: dark) {{
          body, .doom-bg {{ background-color: #000000 !important; color: #EAFFF6 !important; }}
          .doom-card {{ background-color: #030F0A !important; border-color: #00B473 !important; }}
          .doom-panel {{ background-color: #04140F !important; }}
          .doom-accent {{ color: #00FF9C !important; }}
          .doom-text {{ color: #EAFFF6 !important; }}
          .doom-muted {{ color: #AEBBB5 !important; }}
        }}
        [data-ogsc] body, [data-ogsc] .doom-bg {{ background-color: #000000 !important; color: #EAFFF6 !important; }}
        [data-ogsc] .doom-card {{ background-color: #030F0A !important; }}
        [data-ogsc] .doom-panel {{ background-color: #04140F !important; }}
        [data-ogsc] .doom-accent {{ color: #00FF9C !important; }}
        [data-ogsc] .doom-text {{ color: #EAFFF6 !important; }}
      </style>
    </head>
    <body class="doom-bg" style="margin:0;padding:24px;background-color:#000000;font-family:Arial,Helvetica,sans-serif;color:#EAFFF6;">
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" class="doom-bg" style="background-color:#000000;">
        <tr>
          <td align="center">
            <table role="presentation" width="620" cellspacing="0" cellpadding="0" border="0" class="doom-card" style="max-width:620px;width:100%;background-color:#030F0A;border:1px solid #00B473;border-top:3px solid #00FF9C;border-radius:6px;overflow:hidden;">
              <!-- Header -->
              <tr>
                <td style="padding:22px 26px;background:linear-gradient(135deg,#04140F,#083B2A);background-color:#04140F;border-bottom:1px solid #00B473;">
                  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                    <tr>
                      <td valign="middle">
                        <p style="margin:0 0 4px;font-family:'Courier New',Courier,monospace;font-size:10px;letter-spacing:2.2px;color:#00FF9C;font-weight:bold;text-transform:uppercase;">
                          {escape(settings.COLLEGE_NAME.upper())} // OFFICIAL PASS
                        </p>
                        <h1 style="margin:0 0 4px;font-size:25px;letter-spacing:1.5px;color:#EAFFF6;text-transform:uppercase;">
                          {escape(settings.FEST_NAME)}
                        </h1>
                        <p style="margin:0;font-family:'Courier New',Courier,monospace;font-size:11px;letter-spacing:1.5px;color:#9DFFD6;font-weight:bold;text-transform:uppercase;">
                          {escape(settings.FEST_TAGLINE)}
                        </p>
                      </td>
                      <td align="right" valign="middle">
                        <span style="display:inline-block;padding:6px 12px;background-color:#063323;border:1px solid #00FF9C;border-radius:3px;font-family:'Courier New',Courier,monospace;font-size:11px;font-weight:bold;letter-spacing:1.5px;color:#00FF9C;text-transform:uppercase;">
                          {escape(registration.registration_status)} PASS
                        </span>
                      </td>
                    </tr>
                  </table>
                </td>
              </tr>

              <!-- Body -->
              <tr>
                <td style="padding:26px;">
                  <p style="margin:0 0 8px;font-family:'Courier New',Courier,monospace;font-size:11px;letter-spacing:2px;color:#00FF9C;font-weight:bold;text-transform:uppercase;">
                    {escape(day_label.upper())} // {escape(event.category)} ARENA
                  </p>
                  <p style="margin:0 0 10px;font-size:16px;color:#EAFFF6;">
                    Hi <strong style="color:#FFFFFF;">{escape(leader_name)}</strong>,
                  </p>
                  <p style="margin:0 0 20px;color:#AEBBB5;font-size:14px;line-height:1.55;">
                    Your registration for <strong style="color:#00FF9C;">{escape(event_title)}</strong> is confirmed.
                    Present this digital pass or the attached PDF credential at arena entry.
                  </p>

                  <!-- Ticket ID + Inline QR Card -->
                  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#020806;border:1px solid #0B5E40;border-left:4px solid #00FF9C;border-radius:4px;margin-bottom:20px;">
                    <tr>
                      <td valign="middle" style="padding:18px 20px;">
                        <p style="margin:0 0 6px;font-family:'Courier New',Courier,monospace;font-size:10px;color:#9DFFD6;letter-spacing:1.6px;font-weight:bold;text-transform:uppercase;">
                          REFERENCE // TICKET ID
                        </p>
                        <p style="margin:0 0 12px;font-size:21px;font-family:'Courier New',Courier,monospace;color:#00FF9C;font-weight:bold;letter-spacing:1.5px;">
                          {escape(registration.ticket_id)}
                        </p>
                        <p style="margin:0;font-size:12px;color:#AEBBB5;line-height:1.45;">
                          Status: <strong style="color:#00FF9C;">{escape(registration.registration_status)}</strong>
                          &nbsp;&bull;&nbsp;
                          Payment: <strong style="color:#EAFFF6;">{escape(registration.payment_status)}</strong>
                        </p>
                      </td>
                      {qr_block_html}
                    </tr>
                  </table>

                  <!-- Event & Participant Dossier -->
                  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#04140F;border:1px solid #083B2A;border-radius:4px;padding:6px 16px;margin-bottom:20px;">
                    <tr>
                      <td style="padding:10px 14px;">
                        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="font-size:13px;color:#EAFFF6;">
                          <tr>
                            <td width="135" style="padding:7px 0;border-bottom:1px solid #083B2A;color:#AEBBB5;">Event</td>
                            <td style="padding:7px 0;border-bottom:1px solid #083B2A;font-weight:bold;color:#FFFFFF;">{escape(event_title)}</td>
                          </tr>
                          <tr>
                            <td style="padding:7px 0;border-bottom:1px solid #083B2A;color:#AEBBB5;">Participation</td>
                            <td style="padding:7px 0;border-bottom:1px solid #083B2A;color:#9DFFD6;font-weight:bold;">{escape(participation_summary)}</td>
                          </tr>
                          <tr>
                            <td style="padding:7px 0;border-bottom:1px solid #083B2A;color:#AEBBB5;">Schedule</td>
                            <td style="padding:7px 0;border-bottom:1px solid #083B2A;color:#EAFFF6;">{schedule_html}</td>
                          </tr>
                          <tr>
                            <td style="padding:7px 0;border-bottom:1px solid #083B2A;color:#AEBBB5;">Venue</td>
                            <td style="padding:7px 0;border-bottom:1px solid #083B2A;color:#EAFFF6;">{escape(venue_text)}</td>
                          </tr>
                          <tr>
                            <td style="padding:7px 0;border-bottom:1px solid #083B2A;color:#AEBBB5;">Institution</td>
                            <td style="padding:7px 0;border-bottom:1px solid #083B2A;color:#EAFFF6;">{escape(institution)}</td>
                          </tr>
                          {class_row_html}
                          {tx_row_html}
                          <tr>
                            <td style="padding:7px 0;color:#AEBBB5;">Entry Source</td>
                            <td style="padding:7px 0;font-family:'Courier New',Courier,monospace;color:#00FF9C;font-weight:bold;">{escape(registration.registration_source)} // OFFICIAL</td>
                          </tr>
                        </table>
                      </td>
                    </tr>
                  </table>

                  {roster_html}

                  <!-- CTA Buttons -->
                  <table role="presentation" cellspacing="0" cellpadding="0" border="0" style="margin-bottom:20px;">
                    <tr>
                      <td valign="top">
                        <a href="{escape(ticket_url, quote=True)}" style="display:inline-block;padding:12px 22px;background-color:#00FF9C;border:1px solid #00FF9C;color:#04140F;text-decoration:none;border-radius:3px;font-family:'Courier New',Courier,monospace;font-weight:bold;font-size:12px;letter-spacing:1.4px;text-transform:uppercase;">
                          Open Digital Pass
                        </a>
                      </td>
                      {wa_button_html}
                    </tr>
                  </table>

                  <!-- Footer -->
                  <div style="border-top:1px solid #083B2A;padding-top:14px;">
                    <p style="margin:0 0 4px;font-size:12px;color:#AEBBB5;line-height:1.5;">
                      Your official PDF pass is attached. Present this pass &amp; a valid Institution ID Card at the {escape(settings.COLLEGE_NAME)} check-in desk.
                    </p>
                    <p style="margin:0;font-family:'Courier New',Courier,monospace;font-size:10px;letter-spacing:1.4px;color:#00B473;text-transform:uppercase;">
                      {escape(settings.FEST_NAME)} // OFFICIAL EVENT CREDENTIAL
                    </p>
                  </div>
                </td>
              </tr>
            </table>
          </td>
        </tr>
      </table>
    </body>
    </html>
    """

    try:
        email = _DoomsdayEmailMessage(
            subject=subject,
            body=text_body,
            from_email=settings.DEFAULT_FROM_EMAIL,
            to=[recipient],
            inline_images=inline_images,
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
