"""Seed initial Day 1 and Day 2 events for VIBRANZE // 27 (Christ College, Vizhinjam)."""
from datetime import date

from django.core.management.base import BaseCommand

from fest.models import Event

SEED_EVENTS = [
    # DAY 1 — 15 JANUARY 2027 (OPENING PROTOCOL)
    {
        "event_name": "ROBO ARMAGEDDON",
        "category": Event.CATEGORY_TECHNICAL,
        "day": 1,
        "date": date(2027, 1, 15),
        "time": "10:00 AM – 04:00 PM",
        "venue": "Polycarbonate Combat Pit • Courtyard",
        "poster": "/images/fest/event-robotics.webp",
        "registration_fee": "300.00",
        "team_size": "2 – 5 Members",
        "prize_pool": "₹45,000",
        "description": (
            "Combat robotics championship featuring custom 15kg bots engineered for pure "
            "mechanical torque inside a reinforced polycarbonate battle arena."
        ),
        "rules": (
            "Maximum bot weight 15 kg including onboard battery; wireless radio control required.\n"
            "Flamethrowers, EMP rigs, and liquid projectiles are strictly prohibited.\n"
            "3-minute bouts scored on knockout, immobilization, or judge aggression.\n"
            "Mandatory kill-switch inspection 30 minutes prior to arena check-in."
        ),
        "is_registration_open": True,
    },
    {
        "event_name": "AETHERHACK 24H",
        "category": Event.CATEGORY_TECHNICAL,
        "day": 1,
        "date": date(2027, 1, 15),
        "time": "09:30 AM – 06:30 PM",
        "venue": "Main Innovation Arena • Block A",
        "poster": "/images/fest/event-hackathon.webp",
        "registration_fee": "0.00",
        "team_size": "2 – 4 Members",
        "prize_pool": "₹40,000",
        "description": (
            "Flagship engineering sprint where student builders ship AI, FinTech, and "
            "campus sustainability prototypes from zero to live demo."
        ),
        "rules": (
            "Teams of 2 to 4 college students with valid institutional ID cards.\n"
            "All core source code must be authored during official sprint hours.\n"
            "Open-source libraries and public APIs are permitted with attribution.\n"
            "Final pitch includes a 4-minute live demo and 2-minute jury Q&A."
        ),
        "is_registration_open": True,
    },
    {
        "event_name": "RHYTHM ODYSSEY",
        "category": Event.CATEGORY_CULTURAL,
        "day": 1,
        "date": date(2027, 1, 15),
        "time": "02:00 PM – 05:30 PM",
        "venue": "Christ Plaza Amphitheater",
        "poster": "/images/fest/event-cultural.webp",
        "registration_fee": "250.00",
        "team_size": "6 – 14 Members",
        "prize_pool": "₹35,000",
        "description": (
            "High-voltage inter-collegiate group choreography showdown fusing contemporary, "
            "hip-hop, and classical motifs under synchronized DMX spotlights."
        ),
        "rules": (
            "Performance duration must be between 5 and 7 minutes including stage setup.\n"
            "Audio tracks must be submitted in MP3 format at registration desk.\n"
            "Fire, water, or sharp stage props are not allowed on stage.\n"
            "Judged on synchronization, choreography, expression, and stage craft."
        ),
        "is_registration_open": True,
    },
    {
        "event_name": "LUMINA INSTALLATION",
        "category": Event.CATEGORY_ARTS,
        "day": 1,
        "date": date(2027, 1, 15),
        "time": "11:00 AM – 03:30 PM",
        "venue": "Visual Arts Studio • Block C",
        "poster": "/images/fest/event-arts.webp",
        "registration_fee": "100.00",
        "team_size": "1 – 2 Members",
        "prize_pool": "₹18,000",
        "description": (
            "Avant-garde mixed-media art, generative projection, and spatial sculpture "
            "challenge celebrating bold contemporary visual storytelling."
        ),
        "rules": (
            "Themes are revealed on-site at 11:00 AM sharp.\n"
            "Basic canvas, acrylics, and LED strips are provided; personal tools allowed.\n"
            "Entries must include a brief 50-word artist concept note.\n"
            "Evaluated on originality, craftsmanship, lighting interplay, and impact."
        ),
        "is_registration_open": True,
    },
    {
        "event_name": "AUTONOMOUS DRONE LAB",
        "category": Event.CATEGORY_WORKSHOPS,
        "day": 1,
        "date": date(2027, 1, 15),
        "time": "10:30 AM – 01:30 PM",
        "venue": "Aerospace & Robotics Lab • Block B",
        "poster": "/images/fest/event-workshop.webp",
        "registration_fee": "150.00",
        "team_size": "Solo",
        "prize_pool": "Certified",
        "description": (
            "Hands-on flight-controller tuning, PID calibration, and autonomous waypoint "
            "navigation workshop led by aerospace hardware engineers."
        ),
        "rules": (
            "Bring a laptop with USB-C / USB-A port; flight kits are provided in pairs.\n"
            "Attendance for the full 3-hour lab is mandatory for certification.\n"
            "Indoor safety net flight test takes place during the final 45 minutes."
        ),
        "is_registration_open": True,
    },
    {
        "event_name": "VALORANT VANGUARD",
        "category": Event.CATEGORY_GAMING,
        "day": 1,
        "date": date(2027, 1, 15),
        "time": "11:00 AM – 05:00 PM",
        "venue": "Esports Main Stage • Auditorium",
        "poster": "/images/fest/event-sports.webp",
        "registration_fee": "250.00",
        "team_size": "5 Players (+1 Sub)",
        "prize_pool": "₹30,000",
        "description": (
            "5v5 tactical LAN tournament on 128-tick competition rigs culminating in a "
            "live auditorium bracket broadcast."
        ),
        "rules": (
            "Standard Riot Tournament mode; map veto 15 minutes before match.\n"
            "Players may bring personal mice, keyboards, and wired IEMs.\n"
            "Zero tolerance for scripting, bug exploits, or unsportsmanlike conduct."
        ),
        "is_registration_open": True,
    },
    {
        "event_name": "SUNSET EDM & DJ NIGHT",
        "category": Event.CATEGORY_PRO_SHOWS,
        "day": 1,
        "date": date(2027, 1, 15),
        "time": "06:30 PM – 09:30 PM",
        "venue": "Christ College Main Arena Grounds",
        "poster": "/images/fest/performer-dj.webp",
        "registration_fee": "0.00",
        "team_size": "Fest Pass Holders",
        "prize_pool": "Pro Night",
        "description": (
            "Headliner electronic music production set with custom laser rigging, "
            "modular live drops, and immersive stage visuals."
        ),
        "rules": (
            "Valid VIBRANZE // 27 QR event pass and college ID required at entry gate.\n"
            "Gates open at 06:00 PM; bags subject to campus security check.\n"
            "No outside beverages or flash photography near stage rigging."
        ),
        "is_registration_open": True,
    },
    # DAY 2 — 16 JANUARY 2027 (FINALS & PRO NIGHT)
    {
        "event_name": "ZERO-DAY CTF",
        "category": Event.CATEGORY_TECHNICAL,
        "day": 2,
        "date": date(2027, 1, 16),
        "time": "10:00 AM – 02:30 PM",
        "venue": "CyberSec Lab 302 • CS Wing",
        "poster": "/images/fest/event-hackathon.webp",
        "registration_fee": "0.00",
        "team_size": "1 – 2 Members",
        "prize_pool": "₹25,000",
        "description": (
            "Jeopardy-style Capture The Flag battle covering web exploitation, reverse "
            "engineering, cryptography, OSINT, and binary forensics."
        ),
        "rules": (
            "No brute-forcing scoreboard infrastructure or attacking rival teams.\n"
            "Dynamic scoring adjusts challenge points based on total solves.\n"
            "Bring a laptop with preferred security tooling or Linux VM."
        ),
        "is_registration_open": True,
    },
    {
        "event_name": "AI & UI/UX DESIGN LAB",
        "category": Event.CATEGORY_WORKSHOPS,
        "day": 2,
        "date": date(2027, 1, 16),
        "time": "10:30 AM – 01:30 PM",
        "venue": "Design Foundry • Lab 204",
        "poster": "/images/fest/event-workshop.webp",
        "registration_fee": "100.00",
        "team_size": "Solo",
        "prize_pool": "Certified",
        "description": (
            "Intensive studio workshop on interactive motion systems, Figma tokens, and "
            "WebGL storytelling workflows."
        ),
        "rules": (
            "Participants must bring laptops with a modern browser and Figma access.\n"
            "Certificate of completion issued after live prototype review."
        ),
        "is_registration_open": True,
    },
    {
        "event_name": "CAMPUS 7s FLOODLIGHT CUP",
        "category": Event.CATEGORY_SPORTS,
        "day": 2,
        "date": date(2027, 1, 16),
        "time": "09:00 AM – 04:30 PM",
        "venue": "Christ College Turf & Sports Ground",
        "poster": "/images/fest/event-sports.webp",
        "registration_fee": "400.00",
        "team_size": "7 Players (+3 Subs)",
        "prize_pool": "₹28,000",
        "description": (
            "Fast-paced inter-collegiate 7-a-side football knockout championship "
            "building to an electrifying floodlit final."
        ),
        "rules": (
            "15-minute halves; rolling substitutions allowed at referee signal.\n"
            "Turf boots or trainers mandatory; metal studs are strictly banned.\n"
            "All squad players must present valid college IDs at ground check-in."
        ),
        "is_registration_open": True,
    },
    {
        "event_name": "VOICE & BATTLE OF BANDS",
        "category": Event.CATEGORY_CULTURAL,
        "day": 2,
        "date": date(2027, 1, 16),
        "time": "01:30 PM – 05:00 PM",
        "venue": "Christ Plaza Amphitheater",
        "poster": "/images/fest/event-cultural.webp",
        "registration_fee": "300.00",
        "team_size": "4 – 8 Members",
        "prize_pool": "₹32,000",
        "description": (
            "Live acoustic, indie, and rock band showcase competing on full stage "
            "backline for the VIBRANZE // 27 Trophy."
        ),
        "rules": (
            "12-minute slot including soundcheck and stage clearance.\n"
            "Drum kit, bass amp, and PA mics are provided; bring personal guitars/pedals.\n"
            "No backing tracks allowed except click tracks for drummers."
        ),
        "is_registration_open": True,
    },
    {
        "event_name": "NEON CANVAS & SCULPT",
        "category": Event.CATEGORY_ARTS,
        "day": 2,
        "date": date(2027, 1, 16),
        "time": "11:30 AM – 03:00 PM",
        "venue": "Creative Courtyard • Pavilion",
        "poster": "/images/fest/event-arts.webp",
        "registration_fee": "100.00",
        "team_size": "Solo / Duo",
        "prize_pool": "₹15,000",
        "description": (
            "UV-reactive mural painting, digital poster speed-art, and kinetic origami "
            "showcase judged under blacklight illumination."
        ),
        "rules": (
            "3-hour creation window using UV pigments and sustainable materials.\n"
            "Pre-drawn stencils or printed transfers are not permitted."
        ),
        "is_registration_open": True,
    },
    {
        "event_name": "BGMI & EA FC ARENA",
        "category": Event.CATEGORY_GAMING,
        "day": 2,
        "date": date(2027, 1, 16),
        "time": "10:00 AM – 04:00 PM",
        "venue": "Console & Mobile Zone • Lounge C",
        "poster": "/images/fest/event-sports.webp",
        "registration_fee": "200.00",
        "team_size": "4 Players / 1v1",
        "prize_pool": "₹25,000",
        "description": (
            "Squad battle royale drops and 120Hz PS5 knockout fixtures with live "
            "commentary and MVP trophy awards."
        ),
        "rules": (
            "Mobile devices only for BGMI; tablets and emulators prohibited.\n"
            "Standard PMGC scoring matrix for Battle Royale lobbies."
        ),
        "is_registration_open": True,
    },
    {
        "event_name": "HEADLINER LIVE BAND NIGHT",
        "category": Event.CATEGORY_PRO_SHOWS,
        "day": 2,
        "date": date(2027, 1, 16),
        "time": "06:30 PM – 09:45 PM",
        "venue": "Christ College Main Arena Grounds",
        "poster": "/images/fest/performer-band.webp",
        "registration_fee": "0.00",
        "team_size": "Fest Pass Holders",
        "prize_pool": "Finale Show",
        "description": (
            "Closing pro-nite concert starring indie-rock headliners, fusion vocals, "
            "and synchronized campus fireworks under the Vizhinjam night sky."
        ),
        "rules": (
            "Entry via verified VIBRANZE // 27 QR pass and student ID.\n"
            "Follow security marshals' instructions in front-of-stage fan pits."
        ),
        "is_registration_open": True,
    },
]


class Command(BaseCommand):
    help = "Seed Day 1 (15 Jan 2027) and Day 2 (16 Jan 2027) events for VIBRANZE // 27."

    def handle(self, *args, **options):
        created_count = 0
        updated_count = 0
        valid_names = [item["event_name"] for item in SEED_EVENTS]
        Event.objects.exclude(event_name__in=valid_names).delete()
        for item in SEED_EVENTS:
            _, created = Event.objects.update_or_create(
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
