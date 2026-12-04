"""Seed initial Day 1 and Day 2 events for NEXUS // 26."""
from datetime import date

from django.core.management.base import BaseCommand

from fest.models import Event

SEED_EVENTS = [
    # DAY 1 — DECEMBER 18, 2026 (CODE, CYBER & ARENA QUALIFIERS)
    {
        "event_name": "CYBERHACK 24H",
        "category": Event.CATEGORY_TECHNICAL,
        "day": 1,
        "date": date(2026, 12, 18),
        "time": "09:30 AM – 05:30 PM",
        "venue": "Main Innovation Arena • Block A",
        "poster": "/images/posters/cyberhack.svg",
        "registration_fee": "0.00",
        "team_size": "2 – 4 Members",
        "prize_pool": "₹40,000",
        "description": (
            "An intense full-day product engineering sprint where builders ship AI, FinTech, "
            "and cyber-defense prototypes from zero to live demo under mentor checkpoints."
        ),
        "rules": (
            "Teams must consist of 2 to 4 college students with valid ID cards.\n"
            "All core code must be written during the official sprint hours.\n"
            "Open-source libraries and public APIs are permitted with proper attribution.\n"
            "Final pitch includes a 4-minute live product demo and 2-minute Q&A."
        ),
        "is_registration_open": True,
    },
    {
        "event_name": "VALORANT VANGUARD",
        "category": Event.CATEGORY_GAMING,
        "day": 1,
        "date": date(2026, 12, 18),
        "time": "10:30 AM – 04:30 PM",
        "venue": "Esports Main Stage • Auditorium",
        "poster": "/images/posters/valorant.svg",
        "registration_fee": "250.00",
        "team_size": "5 Players (+1 Sub)",
        "prize_pool": "₹35,000",
        "description": (
            "5v5 tactical LAN showdown on 128-tick tournament servers. Double-elimination "
            "bracket culminating in a live stage broadcast."
        ),
        "rules": (
            "Standard Riot Tournament mode; map veto happens 15 minutes before match.\n"
            "Players may bring personal mice, keyboards, and IEMs.\n"
            "Zero tolerance for scripting, bug abuse, or unsportsmanlike conduct.\n"
            "Teams must check in 30 minutes prior to their bracket slot."
        ),
        "is_registration_open": True,
    },
    {
        "event_name": "ZERO-DAY CTF",
        "category": Event.CATEGORY_TECHNICAL,
        "day": 1,
        "date": date(2026, 12, 18),
        "time": "11:00 AM – 03:00 PM",
        "venue": "CyberSec Lab 302 • CS Wing",
        "poster": "/images/posters/zeroday.svg",
        "registration_fee": "0.00",
        "team_size": "1 – 2 Members",
        "prize_pool": "₹20,000",
        "description": (
            "Jeopardy-style Capture The Flag battle covering web exploitation, reverse "
            "engineering, cryptography, OSINT, and binary forensics."
        ),
        "rules": (
            "No brute-forcing the scoreboard infrastructure or attacking other teams.\n"
            "Dynamic scoring adjusts challenge points based on total solves.\n"
            "Sharing flags across teams results in immediate disqualification.\n"
            "Bring your own laptop with Kali/Linux tools or preferred VM."
        ),
        "is_registration_open": True,
    },
    {
        "event_name": "PROMPTFORGE AI",
        "category": Event.CATEGORY_TECHNICAL,
        "day": 1,
        "date": date(2026, 12, 18),
        "time": "01:30 PM – 04:30 PM",
        "venue": "Neural Studio • Seminar Hall B",
        "poster": "/images/posters/promptforge.svg",
        "registration_fee": "100.00",
        "team_size": "Solo",
        "prize_pool": "₹15,000",
        "description": (
            "Master generative AI workflows, agentic automation, and multimodal design "
            "across three timed mystery rounds."
        ),
        "rules": (
            "Individual participation only; internet access is provided on-site.\n"
            "Submissions are judged on accuracy, creativity, and latency efficiency.\n"
            "Prompt logs must be exported and verified by round proctors.\n"
            "Pre-built templates are not allowed."
        ),
        "is_registration_open": True,
    },
    {
        "event_name": "NEON COSPLAY & TECH RUNWAY",
        "category": Event.CATEGORY_NON_TECHNICAL,
        "day": 1,
        "date": date(2026, 12, 18),
        "time": "05:00 PM – 07:30 PM",
        "venue": "Christ Plaza Open Amphitheater",
        "poster": "/images/posters/cosplay.svg",
        "registration_fee": "150.00",
        "team_size": "Solo / Duo",
        "prize_pool": "₹18,000",
        "description": (
            "Cyberpunk, anime, and sci-fi character showcase under synchronized DMX light "
            "arrays and live synthwave beats."
        ),
        "rules": (
            "Props must pass safety inspection at the backstage desk (no sharp metal).\n"
            "Each participant receives a 90-second stage spotlight window.\n"
            "Background audio tracks must be submitted in MP3 format at check-in.\n"
            "Judged on craftsmanship, stage presence, and LED/tech integration."
        ),
        "is_registration_open": True,
    },
    # DAY 2 — DECEMBER 19, 2026 (FINALS, ROBOTICS & CHAMPIONSHIP)
    {
        "event_name": "BGMI OVERDRIVE",
        "category": Event.CATEGORY_GAMING,
        "day": 2,
        "date": date(2026, 12, 19),
        "time": "09:30 AM – 03:30 PM",
        "venue": "Esports Main Stage • Auditorium",
        "poster": "/images/posters/bgmi.svg",
        "registration_fee": "200.00",
        "team_size": "4 Players",
        "prize_pool": "₹30,000",
        "description": (
            "High-stakes Battle Royale squad championship across Erangel, Miramar, and "
            "Sanhok with live spectator casting and MVP bounties."
        ),
        "rules": (
            "Mobile devices only; tablets, emulators, and triggers are prohibited.\n"
            "Standard PMGC point matrix (placement + elimination points).\n"
            "All squad members must carry valid college IDs and wired earphones.\n"
            "Lobby codes are shared 10 minutes before drop."
        ),
        "is_registration_open": True,
    },
    {
        "event_name": "ROBOWARS: TITAN CLASH",
        "category": Event.CATEGORY_TECHNICAL,
        "day": 2,
        "date": date(2026, 12, 19),
        "time": "10:00 AM – 02:30 PM",
        "venue": "Polycarbonate Combat Pit • Courtyard",
        "poster": "/images/posters/robowars.svg",
        "registration_fee": "300.00",
        "team_size": "2 – 5 Members",
        "prize_pool": "₹45,000",
        "description": (
            "Custom-engineered 15kg combat bots clash in a reinforced steel arena. "
            "Spinners, flippers, and pure mechanical torque."
        ),
        "rules": (
            "Maximum bot weight 15 kg including battery; wireless control required.\n"
            "Flamethrowers, EMPs, and liquid projectiles are strictly banned.\n"
            "3-minute rounds with KO, immobilize, or judge aggression scoring.\n"
            "Mandatory safety kill-switch check before entering the pit."
        ),
        "is_registration_open": True,
    },
    {
        "event_name": "UI/UX SPEED BLITZ",
        "category": Event.CATEGORY_TECHNICAL,
        "day": 2,
        "date": date(2026, 12, 19),
        "time": "11:00 AM – 02:00 PM",
        "venue": "Design Foundry • Lab 204",
        "poster": "/images/posters/uiblitz.svg",
        "registration_fee": "0.00",
        "team_size": "Solo / Duo",
        "prize_pool": "₹15,000",
        "description": (
            "180-minute product design sprint to craft interactive futuristic interfaces "
            "and micro-interactions for a secret real-world brief."
        ),
        "rules": (
            "Figma or Framer only; design systems must be created live.\n"
            "Interactive prototype link must be submitted before the countdown ends.\n"
            "Evaluated on visual hierarchy, accessibility, motion polish, and UX clarity."
        ),
        "is_registration_open": True,
    },
    {
        "event_name": "EA FC 26 KNOCKOUT",
        "category": Event.CATEGORY_GAMING,
        "day": 2,
        "date": date(2026, 12, 19),
        "time": "12:30 PM – 04:30 PM",
        "venue": "Console Zone • Lounge C",
        "poster": "/images/posters/eafc.svg",
        "registration_fee": "100.00",
        "team_size": "Solo (1v1)",
        "prize_pool": "₹12,000",
        "description": (
            "1v1 PlayStation 5 single-elimination football tournament on 120Hz OLED "
            "booths leading up to the Grand Final on stage."
        ),
        "rules": (
            "6-minute halves, Tactical Defending, Legendary AI goalkeeper.\n"
            "Club or international teams only; no custom player ratings.\n"
            "Extra time and penalties apply in all knockout fixtures."
        ),
        "is_registration_open": True,
    },
    {
        "event_name": "SYNTHWAVE TREASURE HUNT",
        "category": Event.CATEGORY_NON_TECHNICAL,
        "day": 2,
        "date": date(2026, 12, 19),
        "time": "02:30 PM – 05:30 PM",
        "venue": "Christ College Campus Grounds",
        "poster": "/images/posters/treasure.svg",
        "registration_fee": "100.00",
        "team_size": "3 – 4 Members",
        "prize_pool": "₹14,000",
        "description": (
            "Campus-wide AR & QR cipher chase blending physical clues, logic puzzles, "
            "and rapid checkpoint relays across Christ College."
        ),
        "rules": (
            "At least one smartphone per team with QR scanner & mobile data.\n"
            "Tampering with hidden campus markers leads to instant elimination.\n"
            "First squad to decrypt the final vault code claims the trophy."
        ),
        "is_registration_open": True,
    },
]


class Command(BaseCommand):
    help = "Seed Day 1 and Day 2 events for the NEXUS // 26 college fest."

    def handle(self, *args, **options):
        created_count = 0
        updated_count = 0
        for item in SEED_EVENTS:
            obj, created = Event.objects.update_or_create(
                event_name=item["event_name"],
                defaults=item,
            )
            if created:
                created_count += 1
            else:
                updated_count += 1
        self.stdout.write(
            self.style.SUCCESS(
                f"Seed complete: {created_count} created, {updated_count} updated."
            )
        )
