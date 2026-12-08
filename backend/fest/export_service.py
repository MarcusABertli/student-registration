"""Filtered CSV and styled Excel (.xlsx) export builders for Registration records."""
import csv
import io

from django.utils import timezone
from openpyxl import Workbook
from openpyxl.styles import Alignment, Font, PatternFill


EXPORT_HEADERS = [
    "Ticket ID",
    "Full Name",
    "Email",
    "WhatsApp",
    "Category",
    "Institution",
    "Class / Course / Department",
    "Semester",
    "Event",
    "Day",
    "Participation Type",
    "Team Name",
    "Team Size",
    "Team Members",
    "Registration Source",
    "Payment Status",
    "Transaction ID",
    "Attendance",
    "Status",
    "Registered At (IST)",
]


def _serialize_registration_row(reg) -> list[str]:
    members = reg.team_members if isinstance(reg.team_members, list) else []
    member_names = "; ".join(
        m.get("name", "") if isinstance(m, dict) else str(m) for m in members if m
    )
    participant = getattr(reg, "participant", None)
    category = (
        participant.category
        if participant
        else ("SCHOOL" if reg.event.day == 1 else "COLLEGE")
    )
    created = reg.created_at or reg.registration_date
    created_str = timezone.localtime(created).strftime("%Y-%m-%d %H:%M") if created else ""
    attendance_label = (
        f"{reg.attendance_status} ({reg.checked_in_at.strftime('%Y-%m-%d %H:%M')})"
        if reg.checked_in_at
        else reg.attendance_status
    )
    day_label = (
        "Both Days" if reg.event.day == 0 else f"Day 0{reg.event.day}"
    )
    return [
        reg.ticket_id,
        reg.leader_name,
        reg.leader_email,
        reg.leader_whatsapp or "",
        category,
        reg.institution_name or "",
        reg.class_course_dept or "",
        reg.semester or "",
        reg.event.title or reg.event.event_name,
        day_label,
        reg.get_registration_type_display(),
        reg.team_name or "",
        str(reg.team_size),
        member_names,
        reg.registration_source,
        reg.payment_status,
        reg.payment_reference or "",
        attendance_label,
        reg.registration_status,
        created_str,
    ]


def build_registrations_csv_bytes(queryset) -> bytes:
    buffer = io.StringIO()
    buffer.write("\ufeff")  # UTF-8 BOM for clean Excel opening
    writer = csv.writer(buffer)
    writer.writerow(EXPORT_HEADERS)
    for reg in queryset:
        writer.writerow(_serialize_registration_row(reg))
    return buffer.getvalue().encode("utf-8")


def build_registrations_xlsx_bytes(queryset, sheet_title: str = "Registrations") -> bytes:
    wb = Workbook()
    ws = wb.active
    ws.title = sheet_title[:31]

    header_fill = PatternFill(start_color="1F1135", end_color="1F1135", fill_type="solid")
    header_font = Font(name="Calibri", size=11, bold=True, color="FFFFFF")

    ws.append(EXPORT_HEADERS)
    for col_idx in range(1, len(EXPORT_HEADERS) + 1):
        cell = ws.cell(row=1, column=col_idx)
        cell.fill = header_fill
        cell.font = header_font
        cell.alignment = Alignment(horizontal="center", vertical="center")

    for reg in queryset:
        ws.append(_serialize_registration_row(reg))

    ws.freeze_panes = "A2"
    ws.auto_filter.ref = f"A1:{ws.cell(row=max(ws.max_row, 1), column=len(EXPORT_HEADERS)).coordinate}"

    for col in ws.columns:
        col_letter = col[0].column_letter
        max_len = max((len(str(c.value or "")) for c in col), default=10)
        ws.column_dimensions[col_letter].width = min(max(max_len + 3, 12), 42)

    out = io.BytesIO()
    wb.save(out)
    return out.getvalue()
