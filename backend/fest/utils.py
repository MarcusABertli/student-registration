"""Utilities for unique ticket IDs, QR code images, and esports-style PDF passes."""
import io
import json
import secrets
from pathlib import Path

import qrcode
from django.conf import settings
from django.core.files.base import ContentFile
from PIL import Image
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.utils import ImageReader
from reportlab.pdfgen import canvas


def generate_unique_ticket_id(event_id: int) -> str:
    """Generate a collision-free unique ticket ID tied to the event."""
    from .models import Registration

    for _ in range(10):
        token = secrets.token_hex(4).upper()
        candidate = f"VB27-E{event_id:02d}-{token}"
        if not Registration.objects.filter(ticket_id=candidate).exists():
            return candidate
    raise RuntimeError("Unable to generate a unique ticket ID.")


def build_qr_payload(registration) -> str:
    """Build structured verification payload embedded in the QR code."""
    ticket_url = f"{settings.FRONTEND_URL}/ticket/{registration.ticket_id}"
    return json.dumps(
        {
            "ticket_id": registration.ticket_id,
            "event_id": registration.event_id,
            "event": registration.event.event_name,
            "participant": registration.full_name,
            "status": registration.registration_status,
            "verify_url": ticket_url,
        },
        separators=(",", ":"),
    )


def attach_qr_code(registration) -> None:
    """Generate a crisp neon-accented QR code PNG and attach it to the registration."""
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


def _draw_rounded_rect(pdf, x, y, w, h, radius, fill_color=None, stroke_color=None, line_width=1):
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
    """Render an esports-inspired dark futuristic PDF pass for a single event registration."""
    buffer = io.BytesIO()
    page_w, page_h = A4
    pdf = canvas.Canvas(buffer, pagesize=A4)
    pdf.setTitle(f"{settings.FEST_NAME} Pass - {registration.ticket_id}")

    bg_dark = colors.HexColor("#000000")
    card_bg = colors.HexColor("#0C0814")
    panel_bg = colors.HexColor("#160E24")
    neon_cyan = colors.HexColor("#FBB144")
    neon_purple = colors.HexColor("#B75FF6")
    neon_pink = colors.HexColor("#EACDFF")
    text_white = colors.HexColor("#FFFFFF")
    text_muted = colors.HexColor("#B8B2C8")
    emerald = colors.HexColor("#34D399")

    # Full page dark backdrop
    pdf.setFillColor(bg_dark)
    pdf.rect(0, 0, page_w, page_h, stroke=0, fill=1)

    # Subtle cyber grid lines
    pdf.saveState()
    pdf.setStrokeColor(colors.HexColor("#141E38"))
    pdf.setLineWidth(0.5)
    for gx in range(0, int(page_w), 28):
        pdf.line(gx, 0, gx, page_h)
    for gy in range(0, int(page_h), 28):
        pdf.line(0, gy, page_w, gy)
    pdf.restoreState()

    # Main Pass Card
    card_x = 42
    card_y = 140
    card_w = page_w - 84
    card_h = 560
    _draw_rounded_rect(pdf, card_x, card_y, card_w, card_h, 18, fill_color=card_bg, stroke_color=neon_purple, line_width=1.6)

    # Top header banner inside pass
    banner_h = 92
    _draw_rounded_rect(
        pdf,
        card_x + 14,
        card_y + card_h - banner_h - 14,
        card_w - 28,
        banner_h,
        12,
        fill_color=panel_bg,
        stroke_color=neon_cyan,
        line_width=1,
    )

    pdf.setFillColor(neon_cyan)
    pdf.setFont("Helvetica-Bold", 10)
    pdf.drawString(card_x + 30, card_y + card_h - 38, f"{settings.COLLEGE_NAME.upper()} PRESENTS")

    pdf.setFillColor(text_white)
    pdf.setFont("Helvetica-Bold", 24)
    pdf.drawString(card_x + 30, card_y + card_h - 66, settings.FEST_NAME)

    pdf.setFillColor(neon_pink)
    pdf.setFont("Helvetica-Bold", 10)
    pdf.drawString(card_x + 30, card_y + card_h - 86, settings.FEST_TAGLINE)

    # Status pill on top right
    status_text = registration.registration_status.upper()
    pill_w = 110
    pill_h = 26
    pill_x = card_x + card_w - pill_w - 30
    pill_y = card_y + card_h - 66
    _draw_rounded_rect(pdf, pill_x, pill_y, pill_w, pill_h, 13, fill_color=colors.HexColor("#06332A"), stroke_color=emerald, line_width=1)
    pdf.setFillColor(emerald)
    pdf.setFont("Helvetica-Bold", 10)
    pdf.drawCentredString(pill_x + pill_w / 2, pill_y + 9, status_text)

    # Event Title Section
    event = registration.event
    day_text = "BOTH DAYS" if event.day == 0 else f"DAY 0{event.day}"
    y_cursor = card_y + card_h - 145
    pdf.setFillColor(neon_purple)
    pdf.setFont("Helvetica-Bold", 10)
    pdf.drawString(card_x + 28, y_cursor, f"OFFICIAL EVENT PASS  •  {day_text}  •  {event.category.upper()}")

    y_cursor -= 28
    pdf.setFillColor(text_white)
    pdf.setFont("Helvetica-Bold", 22)
    pdf.drawString(card_x + 28, y_cursor, event.event_name[:42])

    # Divider line
    y_cursor -= 18
    pdf.setStrokeColor(colors.HexColor("#263559"))
    pdf.setLineWidth(1)
    pdf.line(card_x + 28, y_cursor, card_x + card_w - 28, y_cursor)

    # Left column details
    details_x = card_x + 28
    col2_x = card_x + 225
    row_y = y_cursor - 32

    prize_text = (event.prize_pool or "").replace("₹", "INR ").strip()
    date_val = (
        event.date.strftime("%d %b %Y")
        if event.date
        else ("15-16 Jan 2027 (Both Days)" if event.day == 0 else (event.date_display or day_text))
    )
    level_val = event.audience or day_text
    if event.registration_fee is not None:
        right_label_4 = "ENTRY FEE"
        fee_float = float(event.registration_fee)
        right_val_4 = "FREE" if fee_float == 0 else f"INR {int(fee_float) if fee_float.is_integer() else event.registration_fee}"
    elif event.time:
        right_label_4 = "TIME SLOT"
        right_val_4 = event.time
    else:
        right_label_4 = "PRIZE"
        right_val_4 = prize_text or "Official Competition"

    fields = [
        ("PARTICIPANT NAME", registration.full_name, "DEPARTMENT", registration.department),
        ("EMAIL", registration.email, "LEVEL / SCHEDULE", level_val),
        ("HOST CAMPUS", event.venue or settings.COLLEGE_NAME, "FEST SCHEDULE", date_val),
        ("PRIZE", prize_text or "Official Pass", right_label_4, right_val_4),
    ]

    for left_label, left_val, right_label, right_val in fields:
        pdf.setFillColor(text_muted)
        pdf.setFont("Helvetica-Bold", 8.5)
        pdf.drawString(details_x, row_y, left_label)
        pdf.drawString(col2_x, row_y, right_label)

        pdf.setFillColor(text_white)
        pdf.setFont("Helvetica-Bold", 12)
        pdf.drawString(details_x, row_y - 16, str(left_val)[:28])
        pdf.drawString(col2_x, row_y - 16, str(right_val)[:28])
        row_y -= 48

    # Ticket ID + QR Box at bottom of card
    bottom_y = card_y + 24
    box_h = 156
    _draw_rounded_rect(
        pdf,
        card_x + 24,
        bottom_y,
        card_w - 48,
        box_h,
        12,
        fill_color=panel_bg,
        stroke_color=neon_cyan,
        line_width=1,
    )

    pdf.setFillColor(text_muted)
    pdf.setFont("Helvetica-Bold", 9)
    pdf.drawString(card_x + 42, bottom_y + box_h - 32, "UNIQUE TICKET ID")

    pdf.setFillColor(neon_cyan)
    pdf.setFont("Courier-Bold", 18)
    pdf.drawString(card_x + 42, bottom_y + box_h - 58, registration.ticket_id)

    pdf.setFillColor(text_muted)
    pdf.setFont("Helvetica", 9)
    pdf.drawString(card_x + 42, bottom_y + box_h - 86, "Present this QR pass at the event check-in desk.")
    pdf.drawString(card_x + 42, bottom_y + box_h - 101, "Valid exclusively for the registered event shown above.")
    pdf.drawString(
        card_x + 42,
        bottom_y + box_h - 122,
        f"Issued: {registration.registration_date.strftime('%d %b %Y, %I:%M %p')}",
    )

    # QR Code Image
    if registration.qr_code and Path(registration.qr_code.path).exists():
        qr_img = Image.open(registration.qr_code.path)
        qr_reader = ImageReader(qr_img)
        qr_size = 120
        qr_x = card_x + card_w - 42 - qr_size
        qr_y = bottom_y + (box_h - qr_size) / 2
        _draw_rounded_rect(pdf, qr_x - 6, qr_y - 6, qr_size + 12, qr_size + 12, 8, fill_color=colors.white)
        pdf.drawImage(qr_reader, qr_x, qr_y, width=qr_size, height=qr_size)

    # Footer note outside card
    pdf.setFillColor(text_muted)
    pdf.setFont("Helvetica", 8.5)
    pdf.drawCentredString(
        page_w / 2,
        104,
        f"{settings.FEST_NAME} • {settings.COLLEGE_NAME} • Verify online at {settings.FRONTEND_URL}/ticket/{registration.ticket_id}",
    )

    pdf.showPage()
    pdf.save()
    return buffer.getvalue()
