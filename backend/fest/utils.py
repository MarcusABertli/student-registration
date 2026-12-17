"""Utilities for unique ticket IDs, high-entropy QR passes, and Doomsday-themed PDF passes."""
import io
import json
import secrets

import qrcode
from django.conf import settings
from django.core.files.base import ContentFile
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.utils import ImageReader
from reportlab.pdfbase.pdfmetrics import stringWidth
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

    img = qr.make_image(fill_color="#04140f", back_color="#FFFFFF").convert("RGB")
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


def _draw_corner_brackets(pdf, x, y, w, h, length=12, color=None, line_width=1.6):
    """Draw Doomsday tactical HUD corner brackets around a box."""
    pdf.saveState()
    if color:
        pdf.setStrokeColor(color)
    pdf.setLineWidth(line_width)
    # Bottom-left
    pdf.line(x, y, x + length, y)
    pdf.line(x, y, x, y + length)
    # Bottom-right
    pdf.line(x + w - length, y, x + w, y)
    pdf.line(x + w, y, x + w, y + length)
    # Top-left
    pdf.line(x, y + h, x + length, y + h)
    pdf.line(x, y + h - length, x, y + h)
    # Top-right
    pdf.line(x + w - length, y + h, x + w, y + h)
    pdf.line(x + w, y + h - length, x + w, y + h)
    pdf.restoreState()


def _fit_text(text: str, font_name: str, font_size: float, max_width: float) -> str:
    """Truncate text cleanly with an ellipsis so it stays within max_width points."""
    cleaned = " ".join(str(text or "—").split())
    if stringWidth(cleaned, font_name, font_size) <= max_width:
        return cleaned
    ellipsis = "..."
    if stringWidth(ellipsis, font_name, font_size) > max_width:
        return ""
    lo, hi = 0, len(cleaned)
    while lo < hi:
        mid = (lo + hi + 1) // 2
        if stringWidth(cleaned[:mid].rstrip() + ellipsis, font_name, font_size) <= max_width:
            lo = mid
        else:
            hi = mid - 1
    return cleaned[:lo].rstrip() + ellipsis


def _wrap_lines(
    text: str, font_name: str, font_size: float, max_width: float, max_lines: int = 2
) -> list[str]:
    """Wrap text onto at most max_lines lines within max_width points."""
    words = " ".join(str(text or "").split()).split(" ")
    if not words or words == [""]:
        return []
    lines: list[str] = []
    current = ""
    idx = 0
    while idx < len(words):
        word = words[idx]
        candidate = f"{current} {word}".strip() if current else word
        if stringWidth(candidate, font_name, font_size) <= max_width:
            current = candidate
            idx += 1
        elif not current:
            lines.append(_fit_text(word, font_name, font_size, max_width))
            idx += 1
            if len(lines) >= max_lines:
                break
        else:
            lines.append(current)
            current = ""
            if len(lines) >= max_lines - 1:
                remaining = " ".join(words[idx:])
                lines.append(_fit_text(remaining, font_name, font_size, max_width))
                current = ""
                break
    if current and len(lines) < max_lines:
        lines.append(current)
    return lines[:max_lines]


def generate_ticket_pdf(registration) -> bytes:
    """Render a Doomsday-themed HUD PDF pass for an individual or team registration."""
    buffer = io.BytesIO()
    page_w, page_h = A4
    pdf = canvas.Canvas(buffer, pagesize=A4)
    pdf.setTitle(f"{settings.FEST_NAME} Pass - {registration.ticket_id}")

    bg_void = colors.HexColor("#000000")
    card_bg = colors.HexColor("#020806")
    panel_bg = colors.HexColor("#04140f")
    panel_deep = colors.HexColor("#030f0a")
    doom_green = colors.HexColor("#00ff9c")
    doom_emerald = colors.HexColor("#00b473")
    doom_mint = colors.HexColor("#9dffd6")
    doom_border = colors.HexColor("#083b2a")
    grid_line = colors.HexColor("#061f16")
    text_white = colors.HexColor("#eafff6")
    text_pure = colors.HexColor("#ffffff")
    text_silver = colors.HexColor("#aebbb5")
    badge_fill = colors.HexColor("#063323")

    # Void black canvas
    pdf.setFillColor(bg_void)
    pdf.rect(0, 0, page_w, page_h, stroke=0, fill=1)

    margin = 34
    card_x = margin
    card_y = 40
    card_w = page_w - margin * 2
    card_h = page_h - 80

    # Outer Doomsday card container
    _draw_rounded_rect(
        pdf,
        card_x,
        card_y,
        card_w,
        card_h,
        6,
        fill_color=card_bg,
        stroke_color=doom_border,
        line_width=1.2,
    )

    # Subtle HUD background grid inside card
    pdf.saveState()
    pdf.setStrokeColor(grid_line)
    pdf.setLineWidth(0.35)
    gx = card_x + 36
    while gx < card_x + card_w - 16:
        pdf.line(gx, card_y + 12, gx, card_y + card_h - 12)
        gx += 36
    gy = card_y + 36
    while gy < card_y + card_h - 16:
        pdf.line(card_x + 12, gy, card_x + card_w - 12, gy)
        gy += 36
    pdf.restoreState()

    # Tactical Doomsday corner brackets on outer card
    _draw_corner_brackets(pdf, card_x, card_y, card_w, card_h, length=18, color=doom_green, line_width=2.0)

    # Top Header Panel
    header_h = 98
    header_x = card_x + 16
    header_y = card_y + card_h - header_h - 16
    header_w = card_w - 32
    _draw_rounded_rect(
        pdf,
        header_x,
        header_y,
        header_w,
        header_h,
        4,
        fill_color=panel_bg,
        stroke_color=doom_emerald,
        line_width=1.0,
    )
    # Neon green top bar inside header
    pdf.setFillColor(doom_green)
    pdf.rect(header_x, header_y + header_h - 3, header_w, 3, stroke=0, fill=1)

    pdf.setFillColor(doom_green)
    pdf.setFont("Courier-Bold", 9)
    pdf.drawString(
        header_x + 16,
        header_y + header_h - 24,
        _fit_text(f"{settings.COLLEGE_NAME.upper()}  //  OFFICIAL PASS", "Courier-Bold", 9, header_w - 180),
    )

    pdf.setFillColor(text_white)
    pdf.setFont("Helvetica-Bold", 23)
    pdf.drawString(
        header_x + 16,
        header_y + header_h - 54,
        _fit_text(settings.FEST_NAME, "Helvetica-Bold", 23, header_w - 180),
    )

    pdf.setFillColor(doom_mint)
    pdf.setFont("Courier-Bold", 8.5)
    pdf.drawString(
        header_x + 16,
        header_y + header_h - 76,
        _fit_text(settings.FEST_TAGLINE.upper(), "Courier-Bold", 8.5, header_w - 180),
    )

    # Status Pill
    status_label = f"{(registration.registration_status or 'CONFIRMED').upper()} PASS"
    badge_w = 136
    badge_h = 26
    badge_x = header_x + header_w - badge_w - 16
    badge_y = header_y + header_h - 56
    _draw_rounded_rect(
        pdf,
        badge_x,
        badge_y,
        badge_w,
        badge_h,
        3,
        fill_color=badge_fill,
        stroke_color=doom_green,
        line_width=1.1,
    )
    pdf.setFillColor(doom_green)
    pdf.setFont("Courier-Bold", 8.5)
    pdf.drawCentredString(badge_x + badge_w / 2, badge_y + 9, status_label)

    pdf.setFillColor(text_silver)
    pdf.setFont("Courier-Bold", 7.5)
    pdf.drawCentredString(badge_x + badge_w / 2, badge_y - 14, "ARENA CREDENTIAL // V2")

    event = registration.event
    event_title = (event.title or event.event_name).upper()
    day_label = "Both Days (15–16 Jan 2027)" if event.day == 0 else f"Day 0{event.day}"
    ev_date = event.event_date
    date_label = ev_date.strftime("%d %b %Y") if ev_date else (event.date_display or day_label)

    content_x = card_x + 24
    content_w = card_w - 48

    y_cursor = header_y - 24
    pdf.setFillColor(doom_green)
    pdf.setFont("Courier-Bold", 9.5)
    pdf.drawString(
        content_x,
        y_cursor,
        _fit_text(f"{day_label.upper()}  //  {event.category} EVENT", "Courier-Bold", 9.5, content_w),
    )

    y_cursor -= 24
    pdf.setFillColor(text_pure)
    pdf.setFont("Helvetica-Bold", 19)
    title_lines = _wrap_lines(event_title, "Helvetica-Bold", 19, content_w, max_lines=2)
    for idx, tline in enumerate(title_lines):
        if idx > 0:
            y_cursor -= 22
        pdf.drawString(content_x, y_cursor, tline)

    y_cursor -= 18
    pdf.setFillColor(text_silver)
    pdf.setFont("Helvetica", 9.5)
    sched_text = f"Date: {date_label}   |   Time: {event.time or 'TBA'}   |   Venue: {event.venue or settings.COLLEGE_NAME}"
    for sline in _wrap_lines(sched_text, "Helvetica", 9.5, content_w, max_lines=2):
        pdf.drawString(content_x, y_cursor, sline)
        y_cursor -= 13

    y_cursor -= 6
    pdf.setStrokeColor(doom_border)
    pdf.setLineWidth(1)
    pdf.line(content_x, y_cursor, content_x + content_w, y_cursor)
    pdf.setStrokeColor(doom_green)
    pdf.setLineWidth(2)
    pdf.line(content_x, y_cursor, content_x + 96, y_cursor)

    # Two-column layout below divider
    qr_box_w = 166
    qr_pad = 10
    qr_size = qr_box_w - qr_pad * 2  # 146
    qr_box_x = content_x + content_w - qr_box_w
    left_col_w = qr_box_x - content_x - 18

    leader_name = registration.leader_name or registration.full_name
    leader_email = registration.leader_email or registration.email
    institution = registration.institution_name or "N/A"
    class_dept = registration.class_course_dept or "N/A"
    sem_suffix = f" • Sem {registration.semester}" if registration.semester else ""

    y_top_columns = y_cursor - 18

    # Right Column: QR Scanner Bezel + Pass Telemetry Box
    qr_box_h = qr_size + 44
    qr_box_y = y_top_columns - qr_box_h
    _draw_rounded_rect(
        pdf,
        qr_box_x,
        qr_box_y,
        qr_box_w,
        qr_box_h,
        4,
        fill_color=panel_bg,
        stroke_color=doom_emerald,
        line_width=1.0,
    )
    _draw_corner_brackets(pdf, qr_box_x, qr_box_y, qr_box_w, qr_box_h, length=10, color=doom_green, line_width=1.6)

    # White scan pad for reliable QR contrast
    qr_pad_y = qr_box_y + 28
    _draw_rounded_rect(
        pdf,
        qr_box_x + qr_pad - 2,
        qr_pad_y - 2,
        qr_size + 4,
        qr_size + 4,
        3,
        fill_color=colors.white,
        stroke_color=doom_border,
        line_width=0.6,
    )
    if registration.qr_code:
        try:
            registration.qr_code.open("rb")
            qr_bytes = io.BytesIO(registration.qr_code.read())
            registration.qr_code.close()
            pdf.drawImage(ImageReader(qr_bytes), qr_box_x + qr_pad, qr_pad_y, width=qr_size, height=qr_size)
        except Exception:
            pass

    pdf.setFillColor(doom_green)
    pdf.setFont("Courier-Bold", 7.8)
    pdf.drawCentredString(qr_box_x + qr_box_w / 2, qr_box_y + 10, "SCAN AT ARENA ENTRY")

    # Compact telemetry card below QR
    telem_h = 64
    telem_y = qr_box_y - telem_h - 12
    _draw_rounded_rect(
        pdf,
        qr_box_x,
        telem_y,
        qr_box_w,
        telem_h,
        4,
        fill_color=panel_deep,
        stroke_color=doom_border,
        line_width=0.9,
    )
    pdf.setFillColor(doom_mint)
    pdf.setFont("Courier-Bold", 7.2)
    pdf.drawString(qr_box_x + 10, telem_y + telem_h - 15, "PAYMENT STATUS")
    pdf.setFillColor(text_white)
    pdf.setFont("Helvetica-Bold", 9.5)
    pdf.drawString(
        qr_box_x + 10,
        telem_y + telem_h - 28,
        _fit_text(registration.payment_status or "CONFIRMED", "Helvetica-Bold", 9.5, qr_box_w - 20),
    )
    pdf.setFillColor(text_silver)
    pdf.setFont("Courier-Bold", 7.2)
    pdf.drawString(qr_box_x + 10, telem_y + 20, "ENTRY SOURCE")
    pdf.setFillColor(doom_green)
    pdf.setFont("Courier-Bold", 8.8)
    pdf.drawString(
        qr_box_x + 10,
        telem_y + 8,
        _fit_text(f"{registration.registration_source} // OFFICIAL", "Courier-Bold", 8.8, qr_box_w - 20),
    )

    # Left Column: Reference ID HUD Box
    ref_h = 46
    ref_y = y_top_columns - ref_h
    _draw_rounded_rect(
        pdf,
        content_x,
        ref_y,
        left_col_w,
        ref_h,
        4,
        fill_color=panel_bg,
        stroke_color=doom_emerald,
        line_width=0.9,
    )
    pdf.setFillColor(doom_green)
    pdf.rect(content_x, ref_y, 3.5, ref_h, stroke=0, fill=1)
    pdf.setFillColor(doom_mint)
    pdf.setFont("Courier-Bold", 7.5)
    pdf.drawString(content_x + 12, ref_y + ref_h - 15, "REFERENCE // TICKET ID")
    pdf.setFillColor(doom_green)
    pdf.setFont("Courier-Bold", 13.5)
    pdf.drawString(
        content_x + 12,
        ref_y + 11,
        _fit_text(registration.ticket_id, "Courier-Bold", 13.5, left_col_w - 22),
    )

    # Left Column: Dossier Info Rows
    info_rows = [
        ("PARTICIPANT / LEAD", leader_name, text_pure),
        ("PARTICIPATION TYPE", f"{registration.get_registration_type_display()} (Team Size: {registration.team_size})", text_white),
        ("INSTITUTION", institution, text_white),
        ("CLASS / COURSE / DEPT", f"{class_dept}{sem_suffix}", text_white),
        ("EMAIL", leader_email, doom_mint),
        ("WHATSAPP", registration.leader_whatsapp or "N/A", text_white),
    ]
    if registration.team_name:
        info_rows.insert(1, ("TEAM NAME", registration.team_name, doom_green))
    if registration.transaction_id:
        info_rows.append(("TRANSACTION ID", f"{registration.transaction_id} ({registration.payment_status})", doom_green))

    y_left = ref_y - 18
    for label, value, color in info_rows:
        pdf.setFillColor(text_silver)
        pdf.setFont("Courier-Bold", 7.6)
        pdf.drawString(content_x, y_left, label)
        y_left -= 14
        pdf.setFillColor(color)
        pdf.setFont("Helvetica-Bold", 10.5)
        pdf.drawString(content_x, y_left, _fit_text(str(value or "—"), "Helvetica-Bold", 10.5, left_col_w))
        y_left -= 18

    # Team member roster list below both columns
    members = registration.team_members if isinstance(registration.team_members, list) else []
    roster_top = min(y_left, telem_y - 12)
    footer_h = 44
    footer_y = card_y + 14
    if members and roster_top > footer_y + footer_h + 44:
        max_rows = min(len(members), max(1, int((roster_top - (footer_y + footer_h + 36)) // 13)))
        roster_h = 26 + max_rows * 13
        roster_y = roster_top - roster_h
        _draw_rounded_rect(
            pdf,
            content_x,
            roster_y,
            content_w,
            roster_h,
            4,
            fill_color=panel_deep,
            stroke_color=doom_border,
            line_width=0.9,
        )
        pdf.setFillColor(doom_green)
        pdf.rect(content_x, roster_y, 3, roster_h, stroke=0, fill=1)
        pdf.setFont("Courier-Bold", 8.2)
        pdf.drawString(content_x + 12, roster_y + roster_h - 15, f"TEAM ROSTER ({len(members)} ADDITIONAL)")

        ry = roster_y + roster_h - 30
        pdf.setFillColor(text_white)
        pdf.setFont("Helvetica", 9)
        for idx, member in enumerate(members[:max_rows], start=1):
            m_name = member.get("name", "") if isinstance(member, dict) else str(member)
            m_extra = ""
            if isinstance(member, dict) and (member.get("class_course_dept") or member.get("semester")):
                parts = [p for p in [member.get("class_course_dept"), member.get("semester")] if p]
                m_extra = f" ({' · '.join(parts)})"
            pdf.drawString(
                content_x + 14,
                ry,
                _fit_text(f"{idx}. {m_name}{m_extra}", "Helvetica", 9, content_w - 28),
            )
            ry -= 13

    # Doomsday Footer Bar
    _draw_rounded_rect(
        pdf,
        card_x + 16,
        footer_y,
        card_w - 32,
        footer_h,
        4,
        fill_color=panel_bg,
        stroke_color=doom_border,
        line_width=0.9,
    )
    pdf.setFillColor(doom_green)
    pdf.rect(card_x + 16, footer_y, 3, footer_h, stroke=0, fill=1)

    pdf.setFillColor(text_silver)
    pdf.setFont("Helvetica", 8.3)
    pdf.drawString(
        card_x + 28,
        footer_y + 25,
        _fit_text(
            f"Present this digital pass & valid Institution ID Card at the {settings.COLLEGE_NAME} check-in desk.",
            "Helvetica",
            8.3,
            card_w - 56,
        ),
    )
    pdf.setFillColor(doom_green)
    pdf.setFont("Courier-Bold", 8.0)
    wa_link = (event.whatsapp_invite_link or "").strip()
    footer_bottom_text = (
        f"WHATSAPP GROUP: {wa_link}"
        if wa_link
        else f"{settings.FEST_NAME}  //  DOOMSDAY PASS  •  {registration.ticket_id}"
    )
    pdf.drawString(
        card_x + 28,
        footer_y + 10,
        _fit_text(
            footer_bottom_text,
            "Courier-Bold",
            8.0,
            card_w - 56,
        ),
    )
    if wa_link:
        pdf.linkURL(
            wa_link,
            (card_x + 28, footer_y + 6, card_x + card_w - 28, footer_y + 20),
            relative=0,
        )

    pdf.showPage()
    pdf.save()
    return buffer.getvalue()
