"""IST-aware backend visibility rules for Gallery, Schedules, Countdown, and UPI QR."""
import datetime as dt
from zoneinfo import ZoneInfo

from django.conf import settings
from django.utils import timezone

from .models import SiteConfiguration


def _eval_gallery_flag(mode: str, target_date: dt.date, day2_date: dt.date, today_ist: dt.date, post_visible: bool) -> bool:
    if mode == SiteConfiguration.MODE_PUBLIC:
        return True
    if mode == SiteConfiguration.MODE_HIDDEN:
        return False
    # AUTO mode based on IST calendar date
    if today_ist > day2_date:
        return post_visible
    return today_ist >= target_date


def _eval_schedule_flags(cfg: SiteConfiguration, today_ist: dt.date) -> tuple[bool, bool, bool]:
    mode = cfg.schedule_mode
    if mode == SiteConfiguration.MODE_PUBLIC:
        return True, True, True
    if mode == SiteConfiguration.MODE_HIDDEN:
        return False, False, False

    if today_ist < cfg.day1_date:
        return False, False, False
    if today_ist == cfg.day1_date:
        return True, True, False
    if today_ist == cfg.day2_date:
        return True, True, True
    # Post fest
    if cfg.post_event_schedule_visible:
        return True, True, True
    return False, False, False


def compute_visibility_snapshot(request=None) -> dict:
    cfg = SiteConfiguration.get_solo()
    tz = ZoneInfo(cfg.timezone_name or "Asia/Kolkata")
    now_ist = timezone.now().astimezone(tz)
    today_ist = now_ist.date()

    day1_gallery_visible = _eval_gallery_flag(
        cfg.day1_gallery_mode,
        cfg.day1_date,
        cfg.day2_date,
        today_ist,
        cfg.post_event_gallery_visible,
    )
    day2_gallery_visible = _eval_gallery_flag(
        cfg.day2_gallery_mode,
        cfg.day2_date,
        cfg.day2_date,
        today_ist,
        cfg.post_event_gallery_visible,
    )
    schedule_visible, day1_schedule_visible, day2_schedule_visible = _eval_schedule_flags(
        cfg, today_ist
    )

    if today_ist < cfg.day1_date:
        phase = "PRE_FEST"
    elif today_ist == cfg.day1_date:
        phase = "DAY_1_LIVE"
    elif today_ist == cfg.day2_date:
        phase = "DAY_2_LIVE"
    else:
        phase = "POST_FEST"

    default_qr_url = "/images/fest/payment-qr.jpg"
    if cfg.default_payment_qr_image:
        rel_url = cfg.default_payment_qr_image.url
        default_qr_url = (
            request.build_absolute_uri(rel_url) if request is not None else rel_url
        )

    return {
        "fest_name": cfg.fest_name,
        "timezone": cfg.timezone_name,
        "is_site_visible": cfg.is_site_visible,
        "is_events_visible": cfg.is_events_visible,
        "is_gallery_visible": cfg.is_gallery_visible,
        "is_sponsors_visible": cfg.is_sponsors_visible,
        "is_registration_open": cfg.is_registration_open,
        "day1_leaderboard_published": cfg.day1_leaderboard_published,
        "day2_leaderboard_published": cfg.day2_leaderboard_published,
        "now_ist": now_ist.isoformat(),
        "phase": phase,
        "fest_start_at": cfg.fest_start_at.astimezone(tz).isoformat(),
        "fest_end_at": cfg.fest_end_at.astimezone(tz).isoformat(),
        "day1_date": cfg.day1_date.isoformat(),
        "day2_date": cfg.day2_date.isoformat(),
        "day1_gallery_mode": cfg.day1_gallery_mode,
        "day2_gallery_mode": cfg.day2_gallery_mode,
        "schedule_mode": cfg.schedule_mode,
        "post_event_gallery_visible": cfg.post_event_gallery_visible,
        "post_event_schedule_visible": cfg.post_event_schedule_visible,
        "day1_gallery_visible": day1_gallery_visible,
        "day2_gallery_visible": day2_gallery_visible,
        "any_gallery_visible": day1_gallery_visible or day2_gallery_visible,
        "schedule_visible": schedule_visible,
        "day1_schedule_visible": day1_schedule_visible,
        "day2_schedule_visible": day2_schedule_visible,
        "coming_soon_message": cfg.coming_soon_message,
        "default_payment_qr_url": default_qr_url,
        "default_upi_id": cfg.default_upi_id or getattr(settings, "DEFAULT_UPI_ID", ""),
        "default_upi_name": cfg.default_upi_name or getattr(settings, "DEFAULT_UPI_NAME", ""),
    }
