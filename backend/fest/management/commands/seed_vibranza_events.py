import datetime
from decimal import Decimal
import os
from zoneinfo import ZoneInfo

from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand
from django.db import transaction

from fest.models import (
    Committee,
    Event,
    EventCoordinatorAssignment,
    EventSchedule,
    EventVisibilityConfig,
    GalleryImage,
    Sponsor,
    SubAdminPermission,
    UserProfile,
    VolunteerAssignment,
)
from ._teacher_seed_data import VIBRANZA_16_EVENTS

User = get_user_model()

# Maps existing DB rows (from 0001-0004 migrations) to Teacher's standardized slugs
LEGACY_MATCH_MAP = {
    (1, "CRISPELLO"): "crispello-spell-bee",
    (1, "BIZQUEST"): "bisquest",
    (1, "TECHNOVA"): "webxcelerate-ai-techblizt",
    (1, "MIND MATTERS"): "mind-matters",
    (1, "FREEZE IT"): "freeze-it",
    (1, "DANCE DHAMMAKKA"): "group-dance-dance-damakka",
    (1, "MUSIC BAND"): "rhythm-warriors-music-band",
    (0, "FOOTBALL 5s"): "football-5s",
    (2, "BEST MANAGER"): "synergy-360-best-management-team",
    (2, "TECH WAR"): "pitch-mind-ai-techvortex",
    (2, "SPOT CHOREOGRAPHY"): "spot-choreography",
    (2, "FASHION FIESTA"): "fashion-fiesta",
    (2, "DANCE DHAMMAKKA"): "group-dance-beat-blast",
    (2, "MIND MATTERS"): "mindscape",
    (2, "IPL AUCTION"): "ipl-auction",
}

POSTER_SUPPLEMENTAL_EVENTS = [
    {
        "slug": "e-games-arena",
        "day": Event.DAY_BOTH,
        "program_group": Event.GROUP_OTHER,
        "category": Event.CATEGORY_GAMING,
        "title": "E-GAMES",
        "event_name": "E-GAMES",
        "subtitle": "PES • PUBG • MINI MILITIA",
        "event_date": datetime.date(2027, 1, 15),
        "registration_mode": Event.REG_MODE_DUAL,
        "min_team_size": 1,
        "max_team_size": 4,
        "is_fixed_team_size": False,
        "form_config": {
            "show_semester": True,
            "semester_required": False,
            "show_team_name": True,
            "show_alt_contact": False,
            "show_payment_qr": True,
            "payment_required": True,
            "show_id_upload": True,
            "id_upload_multiple": False,
            "id_upload_label": "Upload Student ID Card",
            "require_declaration": False,
            "leader_label": "Player / Squad Lead",
            "solo_participant_label": "Player",
            "institution_label": "Name of School / College",
            "class_course_label": "Class / Course / Department",
            "participant_fields_mode": "list",
            "per_participant_details": False,
            "show_class_course": True,
        },
        "match_legacy": (0, "E-GAMES"),
    },
    {
        "slug": "music-band-collegiate",
        "day": Event.DAY_TWO,
        "program_group": Event.GROUP_INTER_COLLEGIATE,
        "category": Event.CATEGORY_CULTURAL,
        "title": "MUSIC BAND (COLLEGE)",
        "event_name": "MUSIC BAND",
        "subtitle": "Day 02 • Inter-Collegiate Live Band Battle",
        "event_date": datetime.date(2027, 1, 16),
        "registration_mode": Event.REG_MODE_TEAM,
        "min_team_size": 5,
        "max_team_size": 8,
        "is_fixed_team_size": False,
        "form_config": {
            "show_semester": True,
            "semester_required": True,
            "show_team_name": True,
            "show_alt_contact": False,
            "show_payment_qr": True,
            "payment_required": True,
            "show_id_upload": True,
            "id_upload_multiple": False,
            "id_upload_label": "Upload College ID Card",
            "require_declaration": False,
            "leader_label": "Band Lead",
            "institution_label": "Name of the College",
            "class_course_label": "Course / Department",
            "participant_fields_mode": "list",
            "per_participant_details": False,
            "show_class_course": True,
        },
        "match_legacy": (2, "MUSIC BAND"),
    },
    {
        "slug": "cinemix",
        "day": Event.DAY_TWO,
        "program_group": Event.GROUP_INTER_COLLEGIATE,
        "category": Event.CATEGORY_ARTS,
        "title": "CINEMIX",
        "event_name": "CINEMIX",
        "subtitle": "Day 02 • Film & Video Remix Challenge",
        "event_date": datetime.date(2027, 1, 16),
        "registration_mode": Event.REG_MODE_DUAL,
        "min_team_size": 1,
        "max_team_size": 3,
        "is_fixed_team_size": False,
        "form_config": {
            "show_semester": True,
            "semester_required": True,
            "show_team_name": False,
            "show_alt_contact": False,
            "show_payment_qr": True,
            "payment_required": True,
            "show_id_upload": True,
            "id_upload_multiple": False,
            "id_upload_label": "Upload College ID Card",
            "require_declaration": False,
            "leader_label": "Team Lead",
            "solo_participant_label": "Participant",
            "institution_label": "Name of the College",
            "class_course_label": "Course / Department",
            "participant_fields_mode": "list",
            "per_participant_details": False,
            "show_class_course": True,
        },
        "match_legacy": (2, "CINEMIX"),
    },
    *[
        {
            "slug": slug,
            "day": Event.DAY_BOTH,
            "program_group": Event.GROUP_CREATIVE,
            "category": Event.CATEGORY_ARTS,
            "title": name,
            "event_name": name,
            "event_date": datetime.date(2027, 1, 15),
            "registration_mode": Event.REG_MODE_SOLO,
            "min_team_size": 1,
            "max_team_size": 1,
            "is_fixed_team_size": True,
            "form_config": {
                "show_semester": True,
                "semester_required": False,
                "show_team_name": False,
                "show_alt_contact": False,
                "show_payment_qr": True,
                "payment_required": True,
                "show_id_upload": True,
                "id_upload_multiple": False,
                "id_upload_label": "Upload School / College ID Card",
                "require_declaration": False,
                "leader_label": "Participant",
                "institution_label": "Name of School / College",
                "class_course_label": "Class / Course / Department",
                "participant_fields_mode": "list",
                "per_participant_details": False,
                "show_class_course": True,
            },
            "match_legacy": (0, name),
        }
        for slug, name in [
            ("spot-photography", "SPOT PHOTOGRAPHY"),
            ("reels-making-competition", "REELS MAKING COMPETITION"),
            ("creative-instagram-story", "CREATIVE INSTAGRAM STORY"),
            ("nail-art", "NAIL ART"),
            ("face-painting", "FACE PAINTING"),
            ("mehandi-art", "MEHANDI ART"),
        ]
    ],
]

COMMITTEES_SEED = [
    (1, "Overall Coordination", "overall-coordination", "Dr Shain R J"),
    (2, "Technical Committee", "technical-committee", "Sreelekshmi S L"),
    (3, "Quiz & Literary Committee", "quiz-literary", "Arathy Chandran"),
    (4, "Cultural & Dance", "cultural-dance", "Dr Aswathy S A"),
    (5, "Music Band", "music-band", "Mr Athul G Sivan"),
    (6, "Sports & Games", "sports-games", "Sports Committee"),
    (7, "Management & Finance", "management-finance", "Dr Aswathy J S"),
    (8, "Photography & Videography", "photography-videography", "Ms Arathy Chandran"),
    (9, "Social Media & Media Relation", "social-media", "Dr Roshni R J"),
    (10, "Registration Committee", "registration", "Registration Desk"),
    (11, "Programme & Stage Coordination", "programme-stage", "Ms Malu Velayudhan"),
    (12, "Inauguration", "inauguration", "Dr Roshan R"),
    (13, "Hospitality & Food", "hospitality-food", "Hospitality Desk"),
    (14, "Discipline & Security", "discipline-security", "Discipline Team"),
    (15, "Commercial Stalls & Exhibition", "commercial-stalls", "Dr Usha Satheesh"),
    (16, "Lucky Draw & Ticket Distribution", "lucky-draw", "Mr Krishna Prasad K R & Mr Anbin David Joy"),
    (17, "Documentation & Reporting", "documentation", "Ms Lekshmi Chandren C P"),
    (18, "Cleaning & Waste Management", "cleaning-waste", "Mr Arsha A S"),
    (19, "Judges & Guest Coordination", "judges-guest", "Dr Sindhu B I"),
    (20, "Fun Events & Competition", "fun-events", "Dr Arunima Raj"),
    (21, "Designing", "designing", "Ms Neeraja K Panicker"),
    (22, "Website", "website", "Ms Shiny A L"),
]

SLUG_TO_COMMITTEE_CODE = {
    "crispello-spell-bee": "quiz-literary",
    "bisquest": "management-finance",
    "webxcelerate-ai-techblizt": "technical-committee",
    "pitch-mind-ai-techvortex": "technical-committee",
    "mind-matters": "quiz-literary",
    "mindscape": "quiz-literary",
    "freeze-it": "cultural-dance",
    "group-dance-dance-damakka": "cultural-dance",
    "group-dance-beat-blast": "cultural-dance",
    "spot-choreography": "cultural-dance",
    "fashion-fiesta": "cultural-dance",
    "rhythm-warriors-music-band": "music-band",
    "music-band-collegiate": "music-band",
    "football-5s": "sports-games",
    "e-games-arena": "sports-games",
    "synergy-360-best-management-team": "management-finance",
    "ipl-auction": "management-finance",
    "cinemix": "photography-videography",
    "spot-photography": "photography-videography",
    "reels-making-competition": "social-media",
    "creative-instagram-story": "social-media",
    "nail-art": "fun-events",
    "face-painting": "fun-events",
    "mehandi-art": "fun-events",
}

EVENT_FEE_STATUS_MAP = {
    "fashion-fiesta": (Decimal("1000.00"), ""),
    "webxcelerate-ai-techblizt": (None, "To be announced"),
    "group-dance-dance-damakka": (None, "To be announced"),
    "group-dance-beat-blast": (None, "To be announced"),
    "bisquest": (None, "To be announced"),
    "rhythm-warriors-music-band": (None, "Not stated"),
    "mind-matters": (None, "To be announced"),
    "mindscape": (None, "To be announced"),
    "freeze-it": (None, "To be announced"),
    "crispello-spell-bee": (None, "Not stated"),
    "football-5s": (None, "Per team — Amount to be announced"),
    "pitch-mind-ai-techvortex": (None, "To be announced"),
    "ipl-auction": (None, "To be announced"),
    "spot-choreography": (None, "Per participant — Amount to be announced"),
    "synergy-360-best-management-team": (None, "To be announced"),
}

CANONICAL_DISPLAY_ORDER = {
    # Day 01 — Inter-School (1..7)
    "crispello-spell-bee": 1,
    "bisquest": 2,
    "webxcelerate-ai-techblizt": 3,
    "mind-matters": 4,
    "freeze-it": 5,
    "group-dance-dance-damakka": 6,
    "rhythm-warriors-music-band": 7,
    # Day 02 — Inter-Collegiate (8..16)
    "synergy-360-best-management-team": 8,
    "pitch-mind-ai-techvortex": 9,
    "spot-choreography": 10,
    "fashion-fiesta": 11,
    "group-dance-beat-blast": 12,
    "mindscape": 13,
    "music-band-collegiate": 14,
    "cinemix": 15,
    "ipl-auction": 16,
    # Other Competitions — Sports & E-Gaming Arena (17..18)
    "football-5s": 17,
    "e-games-arena": 18,
    # Creative Competitions (19..24)
    "spot-photography": 19,
    "reels-making-competition": 20,
    "creative-instagram-story": 21,
    "nail-art": 22,
    "face-painting": 23,
    "mehandi-art": 24,
}

SPONSORS_SEED = [
    ("CLOUDFORGE AI", Sponsor.TIER_PRESENTING, "PRESENTING PARTNER", "Supporting student innovation, technology showcases, and campus digital experiences at VIBRANZA 2027.", 1),
    ("KERALA STARTUP GRID", Sponsor.TIER_INNOVATION, "INNOVATION PARTNER", "Backing student creators, business strategy competitions, and emerging campus talent.", 2),
    ("CYBERVAULT SEC", Sponsor.TIER_TECH, "TECHNICAL ARENA PARTNER", "Supporting campus technical competitions and collaborative problem-solving challenges.", 3),
    ("SOUNDWAVE PRO", Sponsor.TIER_AUDIO, "LIVE STAGE AUDIO PARTNER", "Delivering concert-grade stage sound and lighting for Live Musical Performances.", 4),
    ("CHRIST INNOVATION LAB", Sponsor.TIER_GENERAL, "CAMPUS TECH WING", "Institutional incubation and hackathon mentor partner at Christ College, Vizhinjam.", 5),
    ("PIXELCRAFT STUDIO", Sponsor.TIER_GENERAL, "CREATIVE DESIGN PARTNER", "Visual arts and digital design partner for campus creative competitions.", 6),
    ("AEROMIND LABS", Sponsor.TIER_GENERAL, "STEM PARTNER", "Applied technology and future skills workshops collaborator.", 7),
    ("ARENA SPORTS CO.", Sponsor.TIER_GENERAL, "ATHLETICS PARTNER", "Official turf and sports partner for NEXTGEN 5s & INFERNO 5s Football.", 8),
]

GALLERY_SEED = [
    ("Christ College Main Campus", "Host venue of VIBRANZA 2027 at Vizhinjam", GalleryImage.DAY_HIGHLIGHT, "Campus", "gallery/christ-college-main.jpg", 1),
    ("Main Entrance Portico", "Delegate check-in & QR pass gateway", GalleryImage.DAY_HIGHLIGHT, "Campus", "gallery/christ-college-portico.jpg", 2),
    ("Christ College Vizhinjam Sign", "Thiruvananthapuram flagship fest campus", GalleryImage.DAY_HIGHLIGHT, "Campus", "gallery/christ-college-sign.jpg", 3),
    ("Day 01 – DJ Night: DJ Sibin", "The Live Concert Experience with BiggBoss Fame DJ Sibin", GalleryImage.DAY_HIGHLIGHT, "Stage", "gallery/dj-sibin.webp", 4),
    ("Day 02 – Live Mega Musical Event", "Thekkinkadu Band, Attam Kalasamithy & Jassi Gift Live", GalleryImage.DAY_HIGHLIGHT, "Stage", "gallery/mega-musical-day2.webp", 5),
    ("Dance & Music Arena", "Dance Dhammakka, Freeze It & Rhythm Warriors", GalleryImage.DAY_HIGHLIGHT, "Events", "gallery/event-cultural.webp", 6),
    ("Technova & Tech War", "Technical creativity & AI coding challenges", GalleryImage.DAY_HIGHLIGHT, "Events", "gallery/event-robotics.webp", 7),
    ("Creative Competitions Showcase", "Spot Photography, Reels Making, Nail Art, Face Painting & Mehandi Art", GalleryImage.DAY_HIGHLIGHT, "Events", "gallery/event-arts.webp", 8),
    ("Other Competitions Arena", "Football 5s & E-Games championships", GalleryImage.DAY_HIGHLIGHT, "Events", "gallery/event-sports.webp", 9),
]


class Command(BaseCommand):
    help = "Non-destructively seed VIBRANZA 2027 events, form configs, committees, sponsors, gallery, schedules, visibility settings, and staff accounts."

    def add_arguments(self, parser):
        parser.add_argument(
            "--with-sample-staff",
            action="store_true",
            default=False,
            help="Create default dev subadmin/teacher/volunteer accounts if missing.",
        )

    @transaction.atomic
    def handle(self, *args, **options):
        cfg = EventVisibilityConfig.get_solo()
        if not cfg.default_payment_qr_image:
            cfg.default_payment_qr_image = "payment_qr/christ-college-upi.png"
            cfg.save(update_fields=["default_payment_qr_image"])

        committees_by_code = {}
        for no, name, code, note in COMMITTEES_SEED:
            c, _ = Committee.objects.update_or_create(
                code=code,
                defaults={"committee_no": no, "name": name, "role_note": note, "is_active": True},
            )
            committees_by_code[code] = c

        # 1. Reconcile canonical fest events onto existing DB rows without deleting active poster events
        slug_by_legacy = {v: k for k, v in LEGACY_MATCH_MAP.items()}
        for idx, spec in enumerate(VIBRANZA_16_EVENTS, start=1):
            slug = spec["slug"]
            ev = Event.objects.filter(slug=slug).first()
            if not ev and slug == "football-5s":
                ev = Event.objects.filter(slug="football-nextgen-5s").first()
            if not ev and slug in slug_by_legacy:
                leg_day, leg_name = slug_by_legacy[slug]
                ev = Event.objects.filter(day=leg_day, event_name__iexact=leg_name).first()
            if not ev:
                ev = Event(slug=slug)

            for field, val in spec.items():
                setattr(ev, field, val)
            ev.slug = slug
            fee_val, note_val = EVENT_FEE_STATUS_MAP.get(slug, (None, "To be announced"))
            ev.registration_fee = fee_val
            ev.fee_note = note_val
            ev.display_order = CANONICAL_DISPLAY_ORDER.get(slug, idx)
            ev.is_active = True
            comm_code = SLUG_TO_COMMITTEE_CODE.get(slug)
            if comm_code and comm_code in committees_by_code:
                ev.committee = committees_by_code[comm_code]
            ev.save()

        Event.objects.filter(slug="football-inferno-5s").update(is_active=False)

        # 2. Enrich Poster-documented events (kept active cleanly alongside Teacher's 16)
        for idx, pspec in enumerate(POSTER_SUPPLEMENTAL_EVENTS, start=100):
            slug = pspec["slug"]
            leg_day, leg_name = pspec["match_legacy"]
            ev = Event.objects.filter(slug=slug).first() or Event.objects.filter(
                day=leg_day, event_name__iexact=leg_name
            ).first()
            if not ev:
                ev = Event(
                    slug=slug,
                    event_name=pspec["event_name"],
                    title=pspec["title"],
                    description=f"Official VIBRANZA 2027 competition: {pspec['title']}.",
                    day=pspec["day"],
                    program_group=pspec["program_group"],
                    category=pspec["category"],
                )
            ev.slug = slug
            ev.day = pspec["day"]
            ev.program_group = pspec["program_group"]
            ev.title = ev.title or pspec["title"]
            if pspec.get("subtitle") and not ev.subtitle:
                ev.subtitle = pspec["subtitle"]
            ev.event_date = pspec["event_date"]
            ev.date = pspec["event_date"]
            ev.registration_mode = pspec["registration_mode"]
            ev.min_team_size = pspec["min_team_size"]
            ev.max_team_size = pspec["max_team_size"]
            ev.is_fixed_team_size = pspec["is_fixed_team_size"]
            fee_val, note_val = EVENT_FEE_STATUS_MAP.get(slug, (None, "To be announced"))
            ev.registration_fee = fee_val
            ev.fee_note = note_val
            if not ev.form_config:
                ev.form_config = pspec["form_config"]
            ev.display_order = CANONICAL_DISPLAY_ORDER.get(slug, idx)
            ev.is_active = True
            comm_code = SLUG_TO_COMMITTEE_CODE.get(slug)
            if comm_code and comm_code in committees_by_code:
                ev.committee = committees_by_code[comm_code]
            ev.save()

        Event.objects.filter(slug="football-inferno-5s").update(is_active=False)

        # 3. Seed Sponsors if table empty
        if Sponsor.objects.count() == 0:
            for name, tier, label, desc, order in SPONSORS_SEED:
                Sponsor.objects.create(
                    name=name,
                    tier=tier,
                    tier_label=label,
                    description=desc,
                    display_order=order,
                    is_active=True,
                )

        # 4. Seed Day 1 & Day 2 Gallery if table empty (visibility remains controlled by EventVisibilityConfig)
        if GalleryImage.objects.count() == 0:
            for title, caption, day, category, rel_img, order in GALLERY_SEED:
                GalleryImage.objects.create(
                    title=title,
                    caption=caption,
                    day=day,
                    category=category,
                    image=rel_img,
                    display_order=order,
                    is_active=True,
                )

        # 5. Seed Schedules if table empty (visibility controlled by EventVisibilityConfig)
        if EventSchedule.objects.count() == 0:
            all_events = list(Event.objects.filter(is_active=True).order_by("day", "display_order"))
            for order_idx, ev in enumerate(all_events, start=1):
                if ev.day in (Event.DAY_ONE, Event.DAY_BOTH):
                    EventSchedule.objects.create(
                        day=EventSchedule.DAY_ONE,
                        event=ev,
                        title=ev.title or ev.event_name,
                        category=ev.category,
                        time_label=ev.time or "10:00 AM",
                        venue=ev.venue or "Christ College Campus",
                        description=ev.subtitle or ev.description[:140],
                        display_order=order_idx,
                        is_active=True,
                    )
                if ev.day in (Event.DAY_TWO, Event.DAY_BOTH):
                    EventSchedule.objects.create(
                        day=EventSchedule.DAY_TWO,
                        event=ev,
                        title=ev.title or ev.event_name,
                        category=ev.category,
                        time_label=ev.time or "10:00 AM",
                        venue=ev.venue or "Christ College Campus",
                        description=ev.subtitle or ev.description[:140],
                        display_order=order_idx,
                        is_active=True,
                    )
            EventSchedule.objects.create(
                day=EventSchedule.DAY_ONE,
                title="Day 01 DJ Night — DJ Sibin (BiggBoss Fame)",
                category="Live Musical Night",
                time_label="06:00 PM – 08:30 PM",
                venue="Main Open Stage, Christ College Vizhinjam",
                description="Live concert showcase featuring BiggBoss Fame DJ Sibin.",
                display_order=999,
                is_active=True,
            )
            EventSchedule.objects.create(
                day=EventSchedule.DAY_TWO,
                title="Day 02 Live Mega Musical Event",
                category="Live Musical Night",
                time_label="06:00 PM – 09:30 PM",
                venue="Main Open Stage, Christ College Vizhinjam",
                description="Live Mega Musical Event by Thekkinkadu Band, Attam Kalasamithy & Jassi Gift.",
                display_order=999,
                is_active=True,
            )

        # 6. Ensure superusers have MAIN_ADMIN profile
        for su in User.objects.filter(is_superuser=True):
            UserProfile.objects.update_or_create(
                user=su,
                defaults={"role": UserProfile.ROLE_MAIN_ADMIN, "is_active": True},
            )

        if options.get("with_sample_staff"):
            default_pw = os.getenv("SEED_STAFF_DEFAULT_PASSWORD", "Vibranze@2027Staff")
            if not User.objects.filter(username="subadmin").exists():
                sub = User.objects.create_user(
                    username="subadmin",
                    email="subadmin@christcollegevizhinjam.local",
                    first_name="Committee Sub-Admin",
                    password=default_pw,
                    is_staff=True,
                )
                UserProfile.objects.create(user=sub, role=UserProfile.ROLE_SUB_ADMIN, designation="Event Desk Lead")
                SubAdminPermission.objects.create(
                    user=sub,
                    can_view_registrations=True,
                    can_create_registrations=True,
                    can_edit_registrations=True,
                    can_delete_registrations=False,
                    can_export_data=True,
                    can_manage_events=False,
                    can_manage_gallery=True,
                    can_manage_sponsors=False,
                    can_manage_schedules=True,
                    can_manage_visibility=False,
                )

            if not User.objects.filter(username="teacher_tech").exists():
                tch = User.objects.create_user(
                    username="teacher_tech",
                    email="sreelekshmi@christcollegevizhinjam.local",
                    first_name="Sreelekshmi S L",
                    password=default_pw,
                )
                UserProfile.objects.create(
                    user=tch,
                    role=UserProfile.ROLE_TEACHER,
                    phone="9562905808",
                    department="Computer Science / Technical",
                    designation="Faculty Coordinator",
                )
                tech_comm = committees_by_code.get("technical-committee")
                if tech_comm:
                    EventCoordinatorAssignment.objects.create(
                        user=tch, committee=tech_comm, role_title="Technical Faculty Lead", phone="9562905808"
                    )

            if not User.objects.filter(username="volunteer_gate").exists():
                vol = User.objects.create_user(
                    username="volunteer_gate",
                    email="volunteer@christcollegevizhinjam.local",
                    first_name="Main Gate Volunteer",
                    password=default_pw,
                )
                UserProfile.objects.create(
                    user=vol,
                    role=UserProfile.ROLE_VOLUNTEER,
                    designation="QR Check-in & Spot Desk Volunteer",
                )
                VolunteerAssignment.objects.create(
                    user=vol, gate_label="Main Portico Check-in", can_spot_register=True
                )

        self.stdout.write(
            self.style.SUCCESS(
                f"Seeded {Event.objects.filter(is_active=True).count()} active events, {Committee.objects.count()} committees, "
                f"{Sponsor.objects.count()} sponsors, {GalleryImage.objects.count()} gallery items, "
                f"{EventSchedule.objects.count()} schedule slots."
            )
        )
