"""Seed official VIBRANZA 2027 competition events for Christ College, Vizhinjam."""
from django.core.management.base import BaseCommand

from fest.models import Event

SEED_EVENTS = [
    # =========================================================================
    # DAY 01 — SCHOOL LEVEL (High School & Higher Secondary)
    # Section: INTER-SCHOOL COMPETITIONS (7 events)
    # =========================================================================
    {
        "event_name": "CRISPELLO",
        "description": "Test your English spelling, vocabulary knowledge and language proficiency.",
        "category": Event.CATEGORY_LITERARY,
        "program_group": Event.GROUP_INTER_SCHOOL,
        "day": Event.DAY_ONE,
        "audience": "High School & Higher Secondary",
        "poster": "/images/fest/event-literary.svg",
        "prize_pool": "₹22,000",
        "is_registration_open": True,
    },
    {
        "event_name": "BIZQUEST",
        "description": "Test your business knowledge, quiz skills and decision-making abilities.",
        "category": Event.CATEGORY_MANAGEMENT,
        "program_group": Event.GROUP_INTER_SCHOOL,
        "day": Event.DAY_ONE,
        "audience": "High School & Higher Secondary",
        "poster": "/images/fest/event-quiz-biz.svg",
        "prize_pool": "₹10,000",
        "is_registration_open": True,
    },
    {
        "event_name": "TECHNOVA",
        "description": "Showcase your technological creativity, innovation and problem-solving skills.",
        "category": Event.CATEGORY_TECHNICAL,
        "program_group": Event.GROUP_INTER_SCHOOL,
        "day": Event.DAY_ONE,
        "audience": "High School & Higher Secondary",
        "poster": "/images/fest/event-robotics.webp",
        "prize_pool": "₹12,000",
        "is_registration_open": True,
    },
    {
        "event_name": "MIND MATTERS",
        "description": "Challenge your intelligence, analytical abilities and logical thinking skills.",
        "category": Event.CATEGORY_LITERARY,
        "program_group": Event.GROUP_INTER_SCHOOL,
        "day": Event.DAY_ONE,
        "audience": "High School & Higher Secondary",
        "poster": "/images/fest/event-quiz-biz.svg",
        "prize_pool": "₹10,000",
        "is_registration_open": True,
    },
    {
        "event_name": "FREEZE IT",
        "description": "Showcase your dance skills through creative moves and freeze poses.",
        "category": Event.CATEGORY_DANCE,
        "program_group": Event.GROUP_INTER_SCHOOL,
        "day": Event.DAY_ONE,
        "audience": "High School & Higher Secondary",
        "poster": "/images/fest/event-cultural.webp",
        "prize_pool": "₹14,000",
        "is_registration_open": True,
    },
    {
        "event_name": "DANCE DHAMMAKKA",
        "description": "Showcase your cinematic dance talent and energetic performance.",
        "category": Event.CATEGORY_DANCE,
        "program_group": Event.GROUP_INTER_SCHOOL,
        "day": Event.DAY_ONE,
        "audience": "High School & Higher Secondary",
        "poster": "/images/fest/event-cultural.webp",
        "prize_pool": "₹14,000",
        "is_registration_open": True,
    },
    {
        "event_name": "MUSIC BAND",
        "description": "Showcase your musical talent through energetic live band performances.",
        "category": Event.CATEGORY_MUSIC,
        "program_group": Event.GROUP_INTER_SCHOOL,
        "day": Event.DAY_ONE,
        "audience": "High School & Higher Secondary",
        "poster": "/images/fest/event-music.svg",
        "prize_pool": "₹12,000",
        "is_registration_open": True,
    },
    # =========================================================================
    # DAY 02 — COLLEGE LEVEL (Undergraduate & Postgraduate)
    # Section: INTER-COLLEGIATE LEVEL COMPETITIONS (9 events)
    # =========================================================================
    {
        "event_name": "BEST MANAGER",
        "description": "Showcase leadership, decision-making and managerial skills.",
        "category": Event.CATEGORY_MANAGEMENT,
        "program_group": Event.GROUP_INTER_COLLEGIATE,
        "day": Event.DAY_TWO,
        "audience": "Undergraduate & Postgraduate",
        "poster": "/images/fest/event-strategy.svg",
        "prize_pool": "₹10,000",
        "is_registration_open": True,
    },
    {
        "event_name": "TECH WAR",
        "description": "Compete through technological knowledge and technical challenges.",
        "category": Event.CATEGORY_TECHNICAL,
        "program_group": Event.GROUP_INTER_COLLEGIATE,
        "day": Event.DAY_TWO,
        "audience": "Undergraduate & Postgraduate",
        "poster": "/images/fest/event-robotics.webp",
        "prize_pool": "₹10,000",
        "is_registration_open": True,
    },
    {
        "event_name": "SPOT CHOREOGRAPHY",
        "description": "Create and perform a dance routine on the spot.",
        "category": Event.CATEGORY_DANCE,
        "program_group": Event.GROUP_INTER_COLLEGIATE,
        "day": Event.DAY_TWO,
        "audience": "Undergraduate & Postgraduate",
        "poster": "/images/fest/event-cultural.webp",
        "prize_pool": "₹7,000",
        "is_registration_open": True,
    },
    {
        "event_name": "FASHION FIESTA",
        "description": "Celebrate creativity, style and fashion on the runway.",
        "category": Event.CATEGORY_FASHION,
        "program_group": Event.GROUP_INTER_COLLEGIATE,
        "day": Event.DAY_TWO,
        "audience": "Undergraduate & Postgraduate",
        "poster": "/images/fest/event-arts.webp",
        "prize_pool": "₹16,000",
        "is_registration_open": True,
    },
    {
        "event_name": "DANCE DHAMMAKKA",
        "description": "Showcase your cinematic dance talent and energy.",
        "category": Event.CATEGORY_DANCE,
        "program_group": Event.GROUP_INTER_COLLEGIATE,
        "day": Event.DAY_TWO,
        "audience": "Undergraduate & Postgraduate",
        "poster": "/images/fest/event-cultural.webp",
        "prize_pool": "₹16,000",
        "is_registration_open": True,
    },
    {
        "event_name": "MIND MATTERS",
        "description": "Test your intelligence, analytical and logical thinking skills.",
        "category": Event.CATEGORY_LITERARY,
        "program_group": Event.GROUP_INTER_COLLEGIATE,
        "day": Event.DAY_TWO,
        "audience": "Undergraduate & Postgraduate",
        "poster": "/images/fest/event-quiz-biz.svg",
        "prize_pool": "₹10,000",
        "is_registration_open": True,
    },
    {
        "event_name": "MUSIC BAND",
        "description": "Showcase musical talent through live band performances.",
        "category": Event.CATEGORY_MUSIC,
        "program_group": Event.GROUP_INTER_COLLEGIATE,
        "day": Event.DAY_TWO,
        "audience": "Undergraduate & Postgraduate",
        "poster": "/images/fest/event-music.svg",
        "prize_pool": "₹14,000",
        "is_registration_open": True,
    },
    {
        "event_name": "CINEMIX",
        "description": "Celebrate cinema through creative cinematic performances.",
        "category": Event.CATEGORY_CINEMA,
        "program_group": Event.GROUP_INTER_COLLEGIATE,
        "day": Event.DAY_TWO,
        "audience": "Undergraduate & Postgraduate",
        "poster": "/images/fest/event-media.svg",
        "prize_pool": "₹7,000",
        "is_registration_open": True,
    },
    {
        "event_name": "IPL AUCTION",
        "description": "Test your strategic thinking, bidding skills and team-building abilities.",
        "category": Event.CATEGORY_MANAGEMENT,
        "program_group": Event.GROUP_INTER_COLLEGIATE,
        "day": Event.DAY_TWO,
        "audience": "Undergraduate & Postgraduate",
        "poster": "/images/fest/event-strategy.svg",
        "prize_pool": "₹7,000",
        "is_registration_open": True,
    },
    # =========================================================================
    # COMMON COMPETITIONS — BOTH DAYS (Open to College Students)
    # Section: OTHER COMPETITIONS (2 events)
    # =========================================================================
    {
        "event_name": "FOOTBALL 5s",
        "description": "Showcase your teamwork and football skills.",
        "category": Event.CATEGORY_SPORTS,
        "program_group": Event.GROUP_OTHER,
        "day": Event.DAY_BOTH,
        "audience": "Open to College Students • Both Days",
        "poster": "/images/fest/event-sports.webp",
        "prize_pool": "₹6,000",
        "is_registration_open": True,
    },
    {
        "event_name": "E-GAMES",
        "description": "Showcase your teamwork and E-GAMING skills.",
        "category": Event.CATEGORY_GAMING,
        "program_group": Event.GROUP_OTHER,
        "day": Event.DAY_BOTH,
        "audience": "Open to College Students • Both Days",
        "games": "PES, PUBG, Mini Militia",
        "poster": "/images/fest/event-sports.webp",
        "prize_pool": "₹6,000",
        "is_registration_open": True,
    },
    # =========================================================================
    # CREATIVE COMPETITIONS — BOTH DAYS (6 events)
    # =========================================================================
    {
        "event_name": "SPOT PHOTOGRAPHY",
        "description": "Capture moments through artistic and creative photography.",
        "category": Event.CATEGORY_ARTS,
        "program_group": Event.GROUP_CREATIVE,
        "day": Event.DAY_BOTH,
        "audience": "Both Days",
        "poster": "/images/fest/event-media.svg",
        "prize_pool": "₹3,000",
        "is_registration_open": True,
    },
    {
        "event_name": "REELS MAKING COMPETITION",
        "description": "Showcase your creativity through engaging reels.",
        "category": Event.CATEGORY_ARTS,
        "program_group": Event.GROUP_CREATIVE,
        "day": Event.DAY_BOTH,
        "audience": "Both Days",
        "poster": "/images/fest/event-media.svg",
        "prize_pool": "₹3,000",
        "is_registration_open": True,
    },
    {
        "event_name": "CREATIVE INSTAGRAM STORY",
        "description": "Create engaging and attractive Instagram stories.",
        "category": Event.CATEGORY_ARTS,
        "program_group": Event.GROUP_CREATIVE,
        "day": Event.DAY_BOTH,
        "audience": "Both Days",
        "poster": "/images/fest/event-media.svg",
        "prize_pool": "₹3,000",
        "is_registration_open": True,
    },
    {
        "event_name": "NAIL ART",
        "description": "Showcase your creativity through beautiful and colourful nail designs.",
        "category": Event.CATEGORY_ARTS,
        "program_group": Event.GROUP_CREATIVE,
        "day": Event.DAY_BOTH,
        "audience": "Both Days",
        "poster": "/images/fest/event-arts.webp",
        "prize_pool": "₹3,000",
        "is_registration_open": True,
    },
    {
        "event_name": "FACE PAINTING",
        "description": "Showcase your creativity through colourful and artistic face designs.",
        "category": Event.CATEGORY_ARTS,
        "program_group": Event.GROUP_CREATIVE,
        "day": Event.DAY_BOTH,
        "audience": "Both Days",
        "poster": "/images/fest/event-arts.webp",
        "prize_pool": "₹3,000",
        "is_registration_open": True,
    },
    {
        "event_name": "MEHANDI ART",
        "description": "Showcase your creativity through intricate and elegant henna designs.",
        "category": Event.CATEGORY_ARTS,
        "program_group": Event.GROUP_CREATIVE,
        "day": Event.DAY_BOTH,
        "audience": "Both Days",
        "poster": "/images/fest/event-arts.webp",
        "prize_pool": "₹3,000",
        "is_registration_open": True,
    },
]


class Command(BaseCommand):
    help = "Seed official VIBRANZA 2027 competition events for Christ College, Vizhinjam."

    def handle(self, *args, **options):
        created_count = 0
        updated_count = 0
        valid_keys = {(item["day"], item["event_name"]) for item in SEED_EVENTS}

        for existing in Event.objects.all():
            if (existing.day, existing.event_name) not in valid_keys:
                existing.delete()

        for item in SEED_EVENTS:
            defaults = {
                "description": item["description"],
                "category": item["category"],
                "program_group": item["program_group"],
                "audience": item["audience"],
                "games": item.get("games", ""),
                "date": None,
                "time": "",
                "venue": "",
                "poster": item["poster"],
                "registration_fee": None,
                "team_size": "",
                "rules": "",
                "prize_pool": item["prize_pool"],
                "is_registration_open": item["is_registration_open"],
            }
            _, created = Event.objects.update_or_create(
                day=item["day"],
                event_name=item["event_name"],
                defaults=defaults,
            )
            if created:
                created_count += 1
            else:
                updated_count += 1

        self.stdout.write(
            self.style.SUCCESS(
                f"Seed complete: {created_count} created, {updated_count} updated ({len(SEED_EVENTS)} total official competitions)."
            )
        )
