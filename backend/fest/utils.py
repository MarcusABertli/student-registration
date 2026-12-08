"""Utilities for unique ticket IDs, high-entropy QR passes, and esports-style PDF passes."""
import io
import json
import secrets

import qrcode
from django.conf import settings
from django.core.files.base import ContentFile
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.utils import ImageReader
from reportlab.pdfgen import canvas


def generate_unique_ticket_id(event_id: int) -> str:
    """Generate a collision-free unique ticket ID tied to the event."""
    from .models import Registration

    for _ in range(12):
        token = secrets.token_hex(4).upper()
        candidate = f"VB27-E{event_id:02d}-{token}"
        if not Registration.objects.filter(ticket_id=candidate).exists():
            return candidate
    raise RuntimeError("Unable to generate a unique ticket ID.")


def build_qr_payload(registration) -> str:
    """Build structured cryptographic verification payload embedded in the QR code."""
    if not registration.qr_token:
        registration.qr_token = secrets.token_urlsafe(32)
    ticket_url = f"{settings.FRONTEND_URL}/ticket/{registration.ticket_id}"
    return json.dumps(
        {
            "v": 2,
            "ticket_id": registration.ticket_id,
            "qr_token": registration.qr_token,
            "event_id": registration.event_id,
            "event": registration.event.title or registration.event.event_name,
            "participant": registration.leader_name or registration.full_name,
            "type": registration.participation_type,
            "team": registration.team_name or "",
            "status": registration.registration_status,
            "verify_url": ticket_url,
        },
        separators=(",", ":"),
    )


def attach_qr_code(registration) -> None:
    """Generate a crisp QR code PNG and attach it to the registration."""
    if not registration.qr_token:
        registration.qr_token = secrets.token_urlsafe(32)
    qr = qrcode.QRCode(
        version=None,
        error_correction=qrcode.constants.ERROR_CORRECT_M,
        box_size=10,
        border=2,
    )
    qr.add_data(build_qr_payload(registration))
    qr.make(fit=True)

    img = qr.make_image(fill_color="#080B14", back_color="#FFFFFF").convert("RGB")
    buffer = io.BytesIO()
    img.save(buffer, format="PNG")
    filename = f"{registration.ticket_id}.png"
    registration.qr_code.save(filename, ContentFile(buffer.getvalue()), save=False)


def _draw_rounded_rect(
    pdf, x, y, w, h, radius, fill_color=None, stroke_color=None, line_width=1
):
    pdf.saveState()
    pdf.setLineWidth(line_width)
    if fill_color:
        pdf.setFillColor(fill_color)
    if stroke_color:
        pdf.setStrokeColor(stroke_color)
    pdf.roundRect(
        x,
        y,
        w,
        h,
        radius,
        stroke=1 if stroke_color else 0,
        fill=1 if fill_color else 0,
    )
    pdf.restoreState()


def generate_ticket_pdf(registration) -> bytes:
    """Render a dark futuristic PDF pass for an individual or team registration."""
    buffer = io.BytesIO()
    page_w, page_h = A4
    pdf = canvas.Canvas(buffer, pagesize=A4)
    pdf.setTitle(f"{settings.FEST_NAME} Pass - {registration.ticket_id}")

    bg_dark = colors.HexColor("#000000")
    card_bg = colors.HexColor("#0C0814")
    panel_bg = colors.HexColor("#160E24")
    neon_gold = colors.HexColor("#FBB144")
    neon_purple = colors.HexColor("#B75FF6")
    neon_pink = colors.HexColor("#EACDFF")
    text_white = colors.HexColor("#FFFFFF")
    text_muted = colors.HexColor("#B8B2C8")
    emerald = colors.HexColor("#34D399")

    pdf.setFillColor(bg_dark)
    pdf.rect(0, 0, page_w, page_h, stroke=0, fill=1)

    margin = 36
    card_x = margin
    card_y = 48
    card_w = page_w - margin * 2
    card_h = page_h - 96

    _draw_rounded_rect(
        pdf, card_x, card_y, card_w, card_h, 18, fill_color=card_bg, stroke_color=neon_purple, line_width=1.5
    )

    header_h = 98
    _draw_rounded_rect(
        pdf,
        card_x + 14,
        card_y + card_h - header_h - 14,
        card_w - 28,
        header_h,
        14,
        fill_color=panel_bg,
        stroke_color=neon_gold,
        line_width=1,
    )

    pdf.setFillColor(neon_gold)
    pdf.setFont("Helvetica-Bold", 10)
    pdf.drawString(card_x + 30, card_y + card_h - 40, f"{settings.COLLEGE_NAME.upper()} PRESENTS")

    pdf.setFillColor(text_white)
    pdf.setFont("Helvetica-Bold", 24)
    pdf.drawString(card_x + 30, card_y + card_h - 70, settings.FEST_NAME)

    pdf.setFillColor(neon_pink)
    pdf.setFont("Helvetica-Bold", 9.5)
    pdf.drawString(card_x + 30, card_y + card_h - 90, settings.FEST_TAGLINE)

    badge_w = 138
    badge_h = 28
    badge_x = card_x + card_w - badge_w - 30
    badge_y = card_y + card_h - 68
    _draw_rounded_rect(
        pdf, badge_x, badge_y, badge_w, badge_h, 14, fill_color=colors.HexColor("#064E3B"), stroke_color=emerald
    )
    pdf.setFillColor(emerald)
    pdf.setFont("Helvetica-Bold", 9.5)
    pdf.drawCentredString(badge_x + badge_w / 2, badge_y + 9, "CONFIRMED PASS")

    event = registration.event
    event_title = (event.title or event.event_name).upper()
    day_label = "Both Days (15–16 Jan 2027)" if event.day == 0 else f"Day 0{event.day}"
    ev_date = event.event_date
    date_label = ev_date.strftime("%d %b %Y") if ev_date else day_label

    y_cursor = card_y + card_h - header_h - 46
    pdf.setFillColor(neon_purple)
    pdf.setFont("Helvetica-Bold", 10)
    pdf.drawString(card_x + 28, y_cursor, f"{day_label.upper()}  •  {event.category} EVENT")

    y_cursor -= 28
    pdf.setFillColor(text_white)
    pdf.setFont("Helvetica-Bold", 20)
    pdf.drawString(card_x + 28, y_cursor, event_title[:44])

    y_cursor -= 24
    pdf.setFillColor(text_muted)
    pdf.setFont("Helvetica", 11)
    pdf.drawString(
        card_x + 28,
        y_cursor,
        f"Date: {date_label}   |   Time: {event.time or 'TBA'}   |   Venue: {event.venue}",
    )

    y_cursor -= 24
    pdf.setStrokeColor(colors.HexColor("#2D1D46"))
    pdf.setLineWidth(1)
    pdf.line(card_x + 28, y_cursor, card_x + card_w - 28, y_cursor)

    leader_name = registration.leader_name or registration.full_name
    leader_email = registration.leader_email or registration.email
    institution = registration.institution_name or registration.department or "N/A"
    class_dept = registration.class_course_dept or registration.department or "N/A"

    y_cursor -= 26
    info_rows = [
        ("REFERENCE / TICKET ID", registration.ticket_id, neon_gold),
        ("PARTICIPANT / LEAD", leader_name, text_white),
        ("PARTICIPATION TYPE", f"{registration.get_registration_type_display()} (Team Size: {registration.team_size})", text_white),
        ("INSTITUTION", institution[:54], text_white),
        ("CLASS / COURSE / DEPT", f"{class_dept[:38]}" + (f" • Sem: {registration.semester}" if registration.semester else ""), text_white),
        ("EMAIL / WHATSAPP", f"{leader_email} • {registration.leader_whatsapp or 'N/A'}", text_muted),
    ]
    if registration.team_name:
        info_rows.insert(2, ("TEAM NAME", registration.team_name, neon_pink))
    if registration.transaction_id:
        info_rows.append(("TRANSACTION / PAYMENT", f"{registration.transaction_id} ({registration.payment_status})", emerald))

    qr_size = 150
    qr_x = card_x + card_w - qr_size - 32
    qr_y = y_cursor - 138

    for label, value, color in info_rows:
        pdf.setFillColor(text_muted)
        pdf.setFont("Helvetica-Bold", 8.5)
        pdf.drawString(card_x + 28, y_cursor, label)
        y_cursor -= 15
        pdf.setFillColor(color)
        pdf.setFont("Helvetica-Bold", 11.5)
        pdf.drawString(card_x + 28, y_cursor, str(value or "—")[:52])
        y_cursor -= 22

    # Team member roster list if multi-member
    members = registration.team_members if isinstance(registration.team_members, list) else []
    if members and y_cursor > card_y + 130:
        y_cursor -= 6
        pdf.setFillColor(neon_purple)
        pdf.setFont("Helvetica-Bold", 9)
        pdf.drawString(card_x + 28, y_cursor, "TEAM ROSTER")
        y_cursor -= 15
        pdf.setFillColor(text_white)
        pdf.setFont("Helvetica", 9.5)
        for idx, member in enumerate(members[:10], start=1):
            if y_cursor < card_y + 70:
                break
            m_name = member.get("name", "") if isinstance(member, dict) else str(member)
            m_extra = ""
            if isinstance(member, dict) and (member.get("class_course_dept") or member.get("semester")):
                parts = [p for p in [member.get("class_course_dept"), member.get("semester")] if p]
                m_extra = f" ({' · '.join(parts)})"
            pdf.drawString(card_x + 32, y_cursor, f"{idx}. {m_name}{m_extra}"[:68])
            y_cursor -= 13

    # QR code box
    _draw_rounded_rect(
        pdf,
        qr_x - 10,
        qr_y - 10,
        qr_size + 20,
        qr_size + 42,
        12,
        fill_color=colors.white,
        stroke_color=neon_purple,
        line_width=1.2,
    )
    if registration.qr_code:
        try:
            registration.qr_code.open("rb")
            qr_bytes = io.BytesIO(registration.qr_code.read())
            registration.qr_code.close()
            pdf.drawImage(ImageReader(qr_bytes), qr_x, qr_y + 18, width=qr_size, height=qr_size)
        except Exception:
            pass

    pdf.setFillColor(colors.HexColor("#111827"))
    pdf.setFont("Helvetica-Bold", 8.5)
    pdf.drawCentredString(qr_x + qr_size / 2, qr_y + 2, "SCAN AT VENUE CHECK-IN")

    # Footer
    footer_y = card_y + 26
    pdf.setFillColor(text_muted)
    pdf.setFont("Helvetica", 8.5)
    pdf.drawString(
        card_x + 28,
        footer_y,
        f"Present this digital pass & valid Institution ID Card at the {settings.COLLEGE_NAME} check-in desk.",
    )
    pdf.setFillColor(neon_gold)
    pdf.setFont("Helvetica-Bold", 8.5)
    pdf.drawString(card_x + 28, footer_y - 14, f"Source: {registration.registration_source} • Official Pass")

    pdf.showPage()
    pdf.save()
    return buffer.getvalue()
