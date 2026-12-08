"""Idempotent management command to seed/update the 16 official VIBRANZA 2027 events."""
from datetime import date
from decimal import Decimal

from django.core.management.base import BaseCommand

from fest.models import Event

PROVISIONAL_FEE = Decimal("100.00")
PROVISIONAL_FEE_NOTE = "Provisional fee ₹100 (subject to update)"


def _flatten_rules(sections: list[dict]) -> str:
    lines = []
    for sec in sections:
        for item in sec.get("items", []):
            lines.append(item)
    return "\n".join(lines)


VIBRANZA_16_EVENTS = [
    # =========================================================================
    # DAY 01 — SCHOOL LEVEL (15 January 2027 • 8 Events)
    # =========================================================================
    {
        "slug": "bisquest",
        "title": "BISQUEST",
        "event_name": "BISQUEST",
        "subtitle": "\"Think Business. Play Smart. Win Big\"",
        "description": (
            "BISQUEST is an exciting business quiz competition designed exclusively for school students. "
            "It aims to test participants' business awareness, logical thinking, creativity and "
            "decision-making skills through engaging and intellectually stimulating challenges covering "
            "brands, marketing, finance, entrepreneurship and business concepts."
        ),
        "category": Event.CATEGORY_MANAGEMENT,
        "program_group": Event.GROUP_INTER_SCHOOL,
        "day": Event.DAY_ONE,
        "audience": "SCHOOL",
        "eligibility": "Exclusively for school students of Classes IX, X, XI and XII.",
        "date": date(2027, 1, 15),
        "event_date": date(2027, 1, 15),
        "date_display": "15 January 2027 (Day 1)",
        "time": "12:30 PM",
        "venue": "AV Room",
        "poster": "/images/fest/event-quiz-biz.svg",
        "registration_fee": PROVISIONAL_FEE,
        "fee_note": PROVISIONAL_FEE_NOTE,
        "spot_registration": "Available",
        "team_size": "2 members per team",
        "registration_mode": Event.REG_MODE_TEAM,
        "min_team_size": 2,
        "max_team_size": 2,
        "is_fixed_team_size": True,
        "no_registration_message": "",
        "form_config": {
            "show_semester": False,
            "show_team_name": False,
            "show_alt_contact": False,
            "show_payment_qr": True,
            "payment_required": True,
            "show_id_upload": True,
            "id_upload_multiple": False,
            "id_upload_label": "Upload School ID Card",
            "require_declaration": False,
            "leader_label": "Team Leader",
            "institution_label": "Name of the School",
            "class_course_label": "Class",
            "participant_fields_mode": "list",
            "per_participant_details": False,
            "show_class_course": True,
        },
        "prize_pool": "₹10,000",
        "prize_breakdown": "",
        "highlights": "\n".join([
            "Four exciting and challenging quiz rounds.",
            "Explore the fascinating world of brands, business, marketing and finance.",
            "Test your business awareness and general knowledge.",
            "Enhance logical thinking, creativity and decision-making skills.",
            "Certificates for the winners.",
        ]),
        "rule_sections": [
            {
                "heading": "Rules & Regulations",
                "items": [
                    "Exclusively for school students in Classes IX, X, XI and XII.",
                    "Each team must consist of two members.",
                    "Use of mobile phones, internet access or any external assistance during the competition is strictly prohibited.",
                    "The decision of the judges shall be final and binding.",
                    "The organisers reserve the right to introduce necessary modifications or additional challenges for smooth conduct.",
                ],
            },
        ],
        "faculty_coordinators": [
            {"name": "Dr Aswathy J S", "role": "Teacher Coordinator", "phone": "9497268968"},
        ],
        "student_coordinators": [
            {"name": "Mr Joyal Joy", "role": "Student Coordinator", "phone": "90373 72638"},
            {"name": "Ms Meera N Praveen", "role": "Student Coordinator", "phone": "8714079700"},
        ],
        "registration_requirements": "\n".join([
            "Name of the School, Team Leader details (Email & WhatsApp), 2 Participants, Class.",
            "Payment QR screenshot, Transaction ID, and School ID upload required.",
        ]),
        "is_registration_open": True,
    },
    {
        "slug": "crispello-spell-bee",
        "title": "CRISPELLO — Spell Bee",
        "event_name": "CRISPELLO — Spell Bee",
        "subtitle": "Inter Higher Secondary School Spell Bee Competition",
        "description": (
            "CRISPELLO is an Inter Higher Secondary School Spell Bee Competition organized by "
            "The Department of English & ELA of Christ College, Vizhinjam. Envisioned to celebrate "
            "the richness of the English language and provide a vibrant platform for young minds "
            "to showcase their linguistic abilities, creativity and confidence."
        ),
        "category": Event.CATEGORY_LITERARY,
        "program_group": Event.GROUP_INTER_SCHOOL,
        "day": Event.DAY_ONE,
        "audience": "SCHOOL",
        "eligibility": (
            "Only students selected from the Preliminary Round already conducted in various Higher "
            "Secondary Schools are eligible for the Secondary and Final Rounds. No direct / walk-in entries allowed."
        ),
        "date": date(2027, 1, 15),
        "event_date": date(2027, 1, 15),
        "date_display": "15 January 2027 (Day 1)",
        "time": "Report: 9:00 AM • CBT: 9:30 AM (20 min) • Listening: 10:15 AM (30 min) • Final: 1:00 PM",
        "venue": "Computer Lab (CBT) & AV Room (Listening Challenge)",
        "poster": "/images/fest/event-literary.svg",
        "registration_fee": PROVISIONAL_FEE,
        "fee_note": PROVISIONAL_FEE_NOTE,
        "spot_registration": "Not allowed (Preliminary Round qualifiers only)",
        "team_size": "Selected Students Only",
        "registration_mode": Event.REG_MODE_NONE,
        "min_team_size": 1,
        "max_team_size": 1,
        "is_fixed_team_size": True,
        "no_registration_message": (
            "No direct / walk-in registration. Only students selected from the Preliminary Round "
            "conducted in schools can participate."
        ),
        "form_config": {
            "show_semester": False,
            "show_team_name": False,
            "show_alt_contact": False,
            "show_payment_qr": False,
            "payment_required": False,
            "show_id_upload": False,
            "id_upload_multiple": False,
            "id_upload_label": "",
            "require_declaration": False,
            "leader_label": "Participant",
            "institution_label": "Name of the School",
            "participant_fields_mode": "list",
            "per_participant_details": False,
            "show_class_course": False,
        },
        "prize_pool": "₹22,000",
        "prize_breakdown": "1st Prize: ₹10,000 • 2nd Prize: ₹7,000 • 3rd Prize: ₹5,000",
        "highlights": "\n".join([
            "Inter-School Spell Bee bringing together top spellers from Higher Secondary Schools.",
            "Multi-Stage Thrilling Challenge: Audio Visual Challenge, Digital Spell Challenge (CBT), and 6 consecutive Final Rounds.",
            "Certificates and recognition for all finalists.",
            "Showcase vocabulary, listening, spelling, and presence of mind.",
        ]),
        "rule_sections": [
            {
                "heading": "Secondary Round — Advanced Spelling Challenge",
                "items": [
                    "Section I – Digital Spell Challenge (CBT): 9:30 AM sharp, Duration: 20 minutes, Venue: Computer Lab.",
                    "Section II – Listening Challenge: 10:15 AM, Duration: 30 minutes, Venue: AV Room.",
                    "Only qualified participants proceed to subsequent rounds.",
                ],
            },
            {
                "heading": "Final Round — SPELLMASTER (1:00 PM)",
                "items": [
                    "6 consecutive competitive rounds: The Master Spell, Vocabulary Vault, The Phonetic Challenge, Visual Word Quest, Reverse Spell Challenge, and Spell Master Showdown.",
                    "Round-specific rules will be communicated at the Final Round.",
                    "The contestant securing the highest overall score is declared the Crispello Spellmaster 2027.",
                ],
            },
            {
                "heading": "General Instructions",
                "items": [
                    "Report at the venue by 09:00 AM and complete verification formalities.",
                    "Carry valid Competition ID / Preliminary selection details as instructed by the organisers.",
                    "Maintain silence, discipline and proper decorum; follow instructions of coordinators, invigilators and judges.",
                    "No mobile phones, unauthorised electronic devices, websites, online resources, or external communication allowed.",
                    "Answers once submitted cannot be altered unless permitted; judges' decision is final and binding.",
                ],
            },
        ],
        "faculty_coordinators": [
            {"name": "Ms. Sruthi Sunil", "role": "Teacher Coordinator", "phone": "7736227806"},
            {"name": "Ms. Giri Krishna L", "role": "Teacher Coordinator", "phone": "+91 62826 37740"},
        ],
        "student_coordinators": [
            {"name": "Asif Muhammed", "role": "Student Coordinator", "phone": "+91 98954 46603"},
            {"name": "Clincy A", "role": "Student Coordinator", "phone": "+91 95672 73052"},
            {"name": "Sneha Prakash", "role": "Student Coordinator", "phone": "+91 88910 79271"},
        ],
        "registration_requirements": "\n".join([
            "No direct / walk-in registration. Preliminary Round selection verification & Competition ID required at 09:00 AM reporting desk.",
        ]),
        "is_registration_open": False,
    },
    {
        "slug": "group-dance-dance-damakka",
        "title": "Group Dance — Dance Damakka",
        "event_name": "Group Dance — Dance Damakka",
        "subtitle": "\"Unleash Your Talent, Feel the Rhythm, Own the Stage\"",
        "description": (
            "A single-round group dance competition open to school students (Classes IX, X, XI, XII) "
            "on 15/01/2027. Teams can perform cinematic or fusion dance forms—and are evaluated out of "
            "100 marks by a panel of three judges based on choreography, synchronization, expression, "
            "music selection, costume, energy, and overall impact."
        ),
        "category": Event.CATEGORY_DANCE,
        "program_group": Event.GROUP_INTER_SCHOOL,
        "day": Event.DAY_ONE,
        "audience": "SCHOOL",
        "eligibility": "Open exclusively to School students (Classes IX, X, XI and XII). Schools may register multiple teams.",
        "date": date(2027, 1, 15),
        "event_date": date(2027, 1, 15),
        "date_display": "15 January 2027 (Day 1)",
        "time": "10:30 AM",
        "venue": "Main Auditorium",
        "poster": "/images/fest/event-cultural.webp",
        "registration_fee": PROVISIONAL_FEE,
        "fee_note": PROVISIONAL_FEE_NOTE,
        "spot_registration": "Not available",
        "team_size": "6–12 members",
        "registration_mode": Event.REG_MODE_TEAM,
        "min_team_size": 6,
        "max_team_size": 12,
        "is_fixed_team_size": False,
        "no_registration_message": "",
        "form_config": {
            "show_semester": False,
            "show_team_name": False,
            "show_alt_contact": False,
            "show_payment_qr": True,
            "payment_required": True,
            "show_id_upload": True,
            "id_upload_multiple": False,
            "id_upload_label": "Upload School ID Card",
            "require_declaration": False,
            "leader_label": "Team Leader",
            "institution_label": "Name of the School",
            "class_course_label": "Class / Course",
            "participant_fields_mode": "list",
            "per_participant_details": False,
            "show_class_course": True,
        },
        "prize_pool": "₹14,000",
        "prize_breakdown": "Includes Best Choreography & Best Costume awards",
        "highlights": "\n".join([
            "Dance Damakka — cinematic and fusion group dance showcase for school teams.",
            "Single-round group dance competition with 5–7 minutes performance time.",
            "Evaluated out of 100 marks by a three-judge panel on choreography, synchronization, expression, music selection, costume, energy & overall impact.",
            "Special awards for Best Choreography and Best Costume.",
        ]),
        "rule_sections": [
            {
                "heading": "Rules & Guidelines",
                "items": [
                    "Open exclusively to School students (Classes IX, X, XI and XII). Each school may register any number of teams.",
                    "Team size: 6 to 12 members per team.",
                    "Each performance must be between 5 and 7 minutes.",
                    "Audio tracks must be submitted in MP3 format prior to the competition; offensive or inappropriate lyrics are strictly prohibited.",
                    "Costumes and props must be safe, decent, and appropriate. Vulgar movements, dangerous stunts, fire, sharp objects, hazardous props, and political, religious, or discriminatory content are banned.",
                    "Report at least 30 minutes before scheduled time. Highest total marks wins; judges' decision is final.",
                ],
            },
        ],
        "faculty_coordinators": [
            {"name": "Dr Aswathy S A", "role": "Teacher Coordinator", "phone": "9995832728"},
        ],
        "student_coordinators": [
            {"name": "Ms Amritha S S", "role": "Student Coordinator", "phone": "7356931535"},
        ],
        "registration_requirements": "\n".join([
            "Submit MP3 audio track to event coordinators prior to competition.",
            "School ID upload, payment screenshot, and Transaction ID required.",
        ]),
        "is_registration_open": True,
    },
    {
        "slug": "football-5s",
        "title": "FOOTBALL 5s",
        "event_name": "FOOTBALL 5s",
        "subtitle": "NEXTGEN 5s (School · Day 1) & INFERNO 5s (College · Day 2)",
        "description": (
            "Five-a-side knockout football tournaments across both fest days at Christ College Ground, "
            "Vizhinjam: NEXTGEN 5s on Day 1 (Inter-School — \"Where Future Champions Begin\") and "
            "INFERNO 5s on Day 2 (Intercollegiate — \"Five Players. One Mission. Ultimate Glory.\"), "
            "showcasing skill, teamwork, tactical excellence, and sportsmanship."
        ),
        "category": Event.CATEGORY_SPORTS,
        "program_group": Event.GROUP_OTHER,
        "day": Event.DAY_BOTH,
        "audience": "Day 1: Inter-School (NEXTGEN 5s) • Day 2: Intercollegiate (INFERNO 5s)",
        "eligibility": (
            "NEXTGEN 5s (Day 1): Bona fide students of the same school with valid School IDs. "
            "INFERNO 5s (Day 2): Bona fide students of the same college with valid College IDs. "
            "(5 playing + up to 3 substitutes, 5–8 members per team)."
        ),
        "date": None,
        "event_date": None,
        "date_display": "15–16 January 2027 (Both Days • Day 1 NEXTGEN 5s & Day 2 INFERNO 5s)",
        "time": "TBA",
        "venue": "Christ College Ground, Vizhinjam",
        "poster": "/images/fest/event-sports.webp",
        "registration_fee": PROVISIONAL_FEE,
        "fee_note": PROVISIONAL_FEE_NOTE,
        "spot_registration": "Subject to availability of slots",
        "team_size": "5–8 players (5+3 subs)",
        "registration_mode": Event.REG_MODE_TEAM,
        "min_team_size": 5,
        "max_team_size": 8,
        "is_fixed_team_size": False,
        "no_registration_message": "",
        "form_config": {
            "show_semester": True,
            "semester_required": False,
            "show_team_name": True,
            "show_alt_contact": True,
            "show_payment_qr": True,
            "payment_required": True,
            "show_id_upload": True,
            "id_upload_multiple": True,
            "id_upload_label": "Upload School / College IDs of ALL Participants",
            "require_declaration": True,
            "declaration_text": (
                "I hereby declare that all the information provided is correct, all team members "
                "are bona fide students of the same institution, and we agree to abide by all tournament "
                "rules and regulations of VIBRANZA 2027."
            ),
            "leader_label": "Team Captain",
            "institution_label": "Name of the School / College",
            "class_course_label": "Class / Course / Department",
            "participant_fields_mode": "list",
            "per_participant_details": True,
            "show_class_course": False,
        },
        "prize_pool": "₹6,000",
        "prize_breakdown": "",
        "highlights": "\n".join([
            "NEXTGEN 5s (Day 1 · 15 Jan 2027): Inter-School five-a-side knockout tournament.",
            "INFERNO 5s (Day 2 · 16 Jan 2027): Intercollegiate five-a-side knockout tournament.",
            "Knockout format with two 7-minute halves, penalty shootouts, and 3rd-place playoff.",
        ]),
        "rule_sections": [
            {
                "heading": "Tournament Format & Playing Rules",
                "items": [
                    "5 to 8 players per team (5 playing + up to 3 substitutes); bona fide students of the same institution with valid IDs (represent only 1 team).",
                    "Knockout format: two 7-minute halves with a 2-minute half-time interval. Drawn matches decided by penalty shootouts; third-place playoff between losing semifinalists.",
                    "Rolling substitutions permitted with referee approval. Offside rule will not apply.",
                    "Matching jerseys, appropriate football footwear, and shin guards are compulsory. Sliding tackles are prohibited.",
                    "Report at least 30 minutes before scheduled match. Misconduct, abusive language, violence, or unsporting behaviour leads to disqualification.",
                    "Referee's decision is final.",
                ],
            },
        ],
        "faculty_coordinators": [
            {"name": "Athul G. Sivan", "role": "Teacher Coordinator (Both Days)", "phone": "8111818376"},
        ],
        "student_coordinators": [
            {"name": "Vismay", "role": "Student Coordinator (Day 1 · NEXTGEN 5s)", "phone": "8590161242"},
            {"name": "Binil B", "role": "Student Coordinator (Day 2 · INFERNO 5s)", "phone": "8848442137"},
        ],
        "registration_requirements": "\n".join([
            "Upload School / College ID cards of ALL participants.",
            "Team Name, Team Captain contact, alternative contact, payment details, and Rules Acceptance Declaration required.",
        ]),
        "is_registration_open": True,
    },
    {
        "slug": "freeze-it",
        "title": "FREEZE IT!",
        "event_name": "FREEZE IT!",
        "subtitle": "A Dance, Expression and Creativity Challenge",
        "description": (
            "Freeze It! is an exciting team-based dance challenge that combines music, movement, emotions, "
            "creativity and spontaneity. Participants begin with a prepared dance performance and face "
            "unexpected music stops and surprise challenges announced by the host. From expressing "
            "different emotions to enacting unexpected situations and creating a final formation, "
            "teams must demonstrate their ability to think quickly, coordinate effectively and respond creatively."
        ),
        "category": Event.CATEGORY_DANCE,
        "program_group": Event.GROUP_INTER_SCHOOL,
        "day": Event.DAY_ONE,
        "audience": "SCHOOL",
        "eligibility": "High School & Higher Secondary School students (5–10 members per team).",
        "date": date(2027, 1, 15),
        "event_date": date(2027, 1, 15),
        "date_display": "15 January 2027 (Day 1)",
        "time": "9:30 AM onwards",
        "venue": "Main Auditorium",
        "poster": "/images/fest/event-cultural.webp",
        "registration_fee": PROVISIONAL_FEE,
        "fee_note": PROVISIONAL_FEE_NOTE,
        "spot_registration": "Not available",
        "team_size": "5–10 members",
        "registration_mode": Event.REG_MODE_TEAM,
        "min_team_size": 5,
        "max_team_size": 10,
        "is_fixed_team_size": False,
        "no_registration_message": "",
        "form_config": {
            "show_semester": False,
            "show_team_name": False,
            "show_alt_contact": False,
            "show_payment_qr": True,
            "payment_required": True,
            "show_id_upload": True,
            "id_upload_multiple": False,
            "id_upload_label": "Upload School ID Card",
            "require_declaration": False,
            "leader_label": "Team Leader",
            "institution_label": "Name of the School",
            "class_course_label": "Class / Course",
            "participant_fields_mode": "list",
            "per_participant_details": False,
            "show_class_course": True,
        },
        "prize_pool": "₹14,000",
        "prize_breakdown": "",
        "highlights": "\n".join([
            "Exciting team-based dance, freeze, and spontaneity challenge.",
            "Unexpected music stops and surprise challenges announced live.",
            "Emotion-expression and situation-based acting rounds.",
            "Creative and coordinated final formations.",
        ]),
        "rule_sections": [
            {
                "heading": "Four Rounds",
                "items": [
                    "Round 1 – Dance & Freeze: Dance when the music plays and freeze when it stops.",
                    "Round 2 – Emotion Express: When the music stops, express the emotion announced by the host through facial expressions.",
                    "Round 3 – Situation Freeze: When the music stops, act out the situation announced by the host and freeze.",
                    "Round 4 – Final Formation: When the music stops for the final time, create a creative team formation and hold the pose.",
                ],
            },
            {
                "heading": "Rules & Song Submission",
                "items": [
                    "Team competition (5–10 members); prepare and learn a 6-minute dance performance in advance.",
                    "Each team performs independently on stage, one after another.",
                    "Freeze immediately whenever the music stops and remain frozen until music resumes or host instructs.",
                    "Submit dance song to Student Coordinators on or before 13 January 2027.",
                    "Judges' decision is final; organisers reserve the right to modify challenges for smooth conduct.",
                ],
            },
        ],
        "faculty_coordinators": [
            {"name": "Ms Neeraja K Panicker", "role": "Teacher Coordinator", "phone": "9961383040"},
            {"name": "Ms Arsha A S", "role": "Teacher Coordinator", "phone": "6238507690"},
        ],
        "student_coordinators": [
            {"name": "Ms A K Meenakshi", "role": "Student Coordinator", "phone": "8281791225"},
            {"name": "Ms Arya B Jayapalan", "role": "Student Coordinator", "phone": "7907185956"},
        ],
        "registration_requirements": "\n".join([
            "Submit dance audio track to Student Coordinators on or before 13 January 2027.",
            "School ID upload, payment screenshot, and Transaction ID required.",
        ]),
        "is_registration_open": True,
    },
    {
        "slug": "mind-matters",
        "title": "Mind Matters",
        "event_name": "Mind Matters",
        "subtitle": "PSYCHOLOGY & SOCIAL WORK COMPETITION — \"Think. Feel. Understand. Create.\"",
        "description": (
            "A four-round psychology- and social work-based competition that encourages students to explore "
            "human behaviour, empathy, mental health awareness, creativity, critical thinking, and social "
            "responsibility. Teams apply psychological concepts to real-world issues through a 2-minute "
            "frozen tableau (Unspoken Narratives), an impactful public awareness advertisement (Empathetic Ads), "
            "a 60–90 second pre-submitted awareness video (Reel for a Cause), and a 30-minute fictional "
            "psychological case analysis (Mind Detective)."
        ),
        "category": Event.CATEGORY_LITERARY,
        "program_group": Event.GROUP_INTER_SCHOOL,
        "day": Event.DAY_ONE,
        "audience": "SCHOOL",
        "eligibility": "Exclusively for School students (Classes IX, X, XI, XII), 5 members per team.",
        "date": date(2027, 1, 15),
        "event_date": date(2027, 1, 15),
        "date_display": "15 January 2027 (Day 1)",
        "time": "10:00 AM",
        "venue": "Seminar Hall",
        "poster": "/images/fest/event-quiz-biz.svg",
        "registration_fee": PROVISIONAL_FEE,
        "fee_note": PROVISIONAL_FEE_NOTE,
        "spot_registration": "To be confirmed",
        "team_size": "5 members per team",
        "registration_mode": Event.REG_MODE_TEAM,
        "min_team_size": 5,
        "max_team_size": 5,
        "is_fixed_team_size": True,
        "no_registration_message": "",
        "form_config": {
            "show_semester": False,
            "show_team_name": False,
            "show_alt_contact": False,
            "show_payment_qr": True,
            "payment_required": True,
            "show_id_upload": True,
            "id_upload_multiple": False,
            "id_upload_label": "Upload School ID Card",
            "require_declaration": False,
            "leader_label": "Team Leader",
            "institution_label": "Name of the School",
            "class_course_label": "Class / Course",
            "participant_fields_mode": "list",
            "per_participant_details": False,
            "show_class_course": True,
        },
        "prize_pool": "₹10,000",
        "prize_breakdown": "",
        "highlights": "\n".join([
            "Four thought-provoking rounds: Unspoken Narratives (Tableau), Empathetic Ads, Reel for a Cause, and Mind Detective.",
            "Explore human behaviour, empathy, psychology, and mental health awareness.",
            "Apply psychological concepts to real-world social issues.",
            "Certificates for the winners.",
        ]),
        "rule_sections": [
            {
                "heading": "Four Competitive Rounds",
                "items": [
                    "Unspoken Narratives: 2-minute frozen tableau (no spoken dialogue permitted).",
                    "Empathetic Ads: Impactful public awareness advertisement.",
                    "Reel for a Cause: 60–90 second awareness video (submission deadline confirmed by coordinators).",
                    "Mind Detective: 30-minute fictional psychological case analysis using only provided evidence (not assumptions).",
                ],
            },
            {
                "heading": "Rules & Guidelines",
                "items": [
                    "Open exclusively to School students (Classes IX, X, XI, XII); 5 members per team.",
                    "All entries, performances, and videos must be original without unauthorised copyrighted material.",
                    "Content must be respectful; mocking mental health conditions, stigmatising, or making unsupported psychological diagnoses is strictly banned.",
                    "Strict adherence to round rules and time limits; judges' decision is final and binding.",
                ],
            },
        ],
        "faculty_coordinators": [
            {"name": "Arathy Chandran", "role": "Teacher Coordinator", "phone": "9400511232"},
            {"name": "Gopika Prasannan", "role": "Teacher Coordinator", "phone": "7902659738"},
        ],
        "student_coordinators": [
            {"name": "Ashik S", "role": "Student Coordinator", "phone": "6282278116"},
            {"name": "Ann Jose", "role": "Student Coordinator", "phone": "8281653085"},
        ],
        "registration_requirements": "\n".join([
            "One form submitted by Team Leader for all 5 team members.",
            "School ID upload & Reel for a Cause submission instructions provided upon registration.",
        ]),
        "is_registration_open": True,
    },
    {
        "slug": "rhythm-warriors-music-band",
        "title": "RHYTHM WARRIORS — Music Band",
        "event_name": "RHYTHM WARRIORS — Music Band",
        "subtitle": "Inter-School Music Band Competition",
        "description": (
            "VIBRANZA 2027 Inter-School Music Band Competition — RHYTHM WARRIORS 2027, celebrating live "
            "school bands performing cover songs or original compositions across Malayalam, Hindi, English, "
            "or Tamil."
        ),
        "category": Event.CATEGORY_MUSIC,
        "program_group": Event.GROUP_INTER_SCHOOL,
        "day": Event.DAY_ONE,
        "audience": "SCHOOL",
        "eligibility": "Bona fide students of the same School with valid School ID. Maximum 1 team per school.",
        "date": date(2027, 1, 15),
        "event_date": date(2027, 1, 15),
        "date_display": "15 January 2027 (Day 1)",
        "time": "10:30 AM (15 min performance + 5 min setup/sound check per team)",
        "venue": "Open Stage (Canteen Side)",
        "poster": "/images/fest/event-music.svg",
        "registration_fee": PROVISIONAL_FEE,
        "fee_note": PROVISIONAL_FEE_NOTE,
        "spot_registration": "Pre-registration & ID verification required",
        "team_size": "5–8 members",
        "registration_mode": Event.REG_MODE_TEAM,
        "min_team_size": 5,
        "max_team_size": 8,
        "is_fixed_team_size": False,
        "no_registration_message": "",
        "form_config": {
            "show_semester": False,
            "show_team_name": False,
            "show_alt_contact": False,
            "show_payment_qr": True,
            "payment_required": True,
            "show_id_upload": True,
            "id_upload_multiple": False,
            "id_upload_label": "Upload School ID Card",
            "require_declaration": False,
            "leader_label": "Team Leader",
            "institution_label": "Name of the School",
            "class_course_label": "Class / Course",
            "participant_fields_mode": "list",
            "per_participant_details": False,
            "show_class_course": True,
            "form_notice": "Note: Maximum 1 team per school.",
        },
        "prize_pool": "₹12,000",
        "prize_breakdown": "1st Prize: ₹12,000",
        "highlights": "\n".join([
            "15 minutes performance + 5 minutes setup / sound check.",
            "Malayalam / Hindi / English / Tamil songs or a mix (minimum 2 songs).",
            "Both cover songs and original compositions allowed.",
            "100% live music — no pre-recorded tracks, karaoke, or backing vocals.",
        ]),
        "rule_sections": [
            {
                "heading": "General Instructions & Rules",
                "items": [
                    "Each school can send only 1 team of 5–8 members (including vocalists) with valid School IDs.",
                    "Time limit: 15 min performance + 5 min setup/sound check. Exceeding time leads to negative marks.",
                    "Perform minimum 2 songs (Malayalam / Hindi / English / Tamil or mix); covers & originals allowed.",
                    "Teams must bring their own instruments. Pre-recorded tracks / karaoke / backing vocals are not allowed.",
                    "Vulgarity, communal hatred, or political insult leads to disqualification. Judges' decision is final.",
                ],
            },
            {
                "heading": "Programme Flow & Do's / Don'ts",
                "items": [
                    "Flow: (1) Registration, ID verification & lot for performance order → (2) Anchor instructions → (3) Final Performance Round → (4) Judges' deliberation & result.",
                    "Do's: Report 1 hour before slot with ID cards; submit song list & lyrics 2 days before event; respect sound engineers & volunteers; maintain backstage discipline.",
                    "Don'ts: No abusive language, smoking, or alcohol on campus; no damage to property/instruments; do not exceed time limit or argue with judges/organizers.",
                ],
            },
        ],
        "faculty_coordinators": [
            {"name": "Sreeja B", "role": "Teacher Co-ordinator", "phone": "9567613720"},
            {"name": "Seethu Vijayan", "role": "Teacher Co-ordinator", "phone": "9562627325"},
        ],
        "student_coordinators": [
            {"name": "Ashtami Pradeep", "role": "Student Co-ordinator", "phone": "9846369081"},
        ],
        "registration_requirements": "\n".join([
            "Maximum 1 team per school.",
            "Submit song list and lyrics 2 days before the event; report 1 hour before your slot with valid School IDs.",
        ]),
        "is_registration_open": True,
    },
    {
        "slug": "webxcelerate-ai-techblizt",
        "title": "WEBXCELERATE AI — TECHBLIZT",
        "event_name": "WEBXCELERATE AI — TECHBLIZT",
        "subtitle": "AI-Driven Web Design & Rapid Prototyping Competition",
        "description": (
            "A three-round AI-driven web design and development competition exclusively for High School "
            "and Higher Secondary (+2) students that encourages creativity, rapid prototyping, "
            "problem-solving, and technical presentation skills. Teams apply modern AI tools and web "
            "concepts to real-world design challenges through a 30-minute Sitemap Designing round "
            "(or a preliminary quiz if entries are high), a rapid Website Building round for the top "
            "15 qualifying teams, and a final Presentation showcase before the judging panel."
        ),
        "category": Event.CATEGORY_TECHNICAL,
        "program_group": Event.GROUP_INTER_SCHOOL,
        "day": Event.DAY_ONE,
        "audience": "SCHOOL",
        "eligibility": "Exclusively for High School and Higher Secondary (+2) students (2 members per team).",
        "date": date(2027, 1, 15),
        "event_date": date(2027, 1, 15),
        "date_display": "15 January 2027 (Day 1)",
        "time": "10:30 AM",
        "venue": "Computer Lab",
        "poster": "/images/fest/event-robotics.webp",
        "registration_fee": PROVISIONAL_FEE,
        "fee_note": PROVISIONAL_FEE_NOTE,
        "spot_registration": "Yes, Available",
        "team_size": "2 members per team",
        "registration_mode": Event.REG_MODE_TEAM,
        "min_team_size": 2,
        "max_team_size": 2,
        "is_fixed_team_size": True,
        "no_registration_message": "",
        "form_config": {
            "show_semester": False,
            "show_team_name": False,
            "show_alt_contact": False,
            "show_payment_qr": True,
            "payment_required": True,
            "show_id_upload": True,
            "id_upload_multiple": True,
            "id_upload_label": "Upload School ID / Authorisation Letter (Both Participants)",
            "require_declaration": False,
            "leader_label": "Team Leader",
            "institution_label": "Name of the School",
            "class_course_label": "Class / Course",
            "participant_fields_mode": "list",
            "per_participant_details": False,
            "show_class_course": True,
        },
        "prize_pool": "₹12,000",
        "prize_breakdown": "",
        "highlights": "\n".join([
            "Three fast-paced rounds designed to test creativity and tech skills.",
            "Explore AI-powered web design, UI/UX planning, and rapid development.",
            "Hands-on challenges: Sitemap Designing, Live Building, and Final Presentation.",
            "Apply modern AI tools to build functional websites from scratch.",
            "Certificates for the winners.",
        ]),
        "rule_sections": [
            {
                "heading": "Rounds & Guidelines",
                "items": [
                    "Teams must consist of 2 High School / Higher Secondary (+2) students.",
                    "Round 1 – Sitemap Designing: 30 minutes (if participating teams are high, Round 1 will be conducted as a preliminary quiz).",
                    "Round 2 – Website Building: Rapid website building round for the top 15 qualifying teams.",
                    "Round 3 – Presentation: Final project showcase to the judging panel.",
                ],
            },
        ],
        "faculty_coordinators": [
            {"name": "Sreelekshmi S L", "role": "Faculty Lead", "phone": "9562905808"},
        ],
        "student_coordinators": [
            {"name": "Akhil A", "role": "General Convener (S5 BCA)", "phone": "8304042225"},
            {"name": "Saira Shibli", "role": "General Convener (S5 BCA)", "phone": "8848262491"},
            {"name": "Angeleena S S", "role": "Coordinator (S5 BCA)", "phone": "9562016333"},
            {"name": "Alan Stanley", "role": "Coordinator (S3 BCA)", "phone": "7012071272"},
        ],
        "registration_requirements": "\n".join([
            "Name of the School, Team Leader Email & WhatsApp, 2 Participant Names & Class/Course.",
            "Payment screenshot, Transaction ID, and School ID / Authorisation Letter (both participants).",
        ]),
        "is_registration_open": True,
    },

    # =========================================================================
    # DAY 02 — COLLEGE LEVEL (16 January 2027 • 8 Events)
    # =========================================================================
    {
        "slug": "group-dance-beat-blast",
        "title": "Group Dance — Beat Blast",
        "event_name": "Group Dance — Beat Blast",
        "subtitle": "\"Feel the Beat, Express the Passion, Celebrate the Talent\"",
        "description": (
            "A single-round group dance competition open to collegiate students on 16/01/2027. "
            "Teams can perform cinematic or fusion dance forms—and are evaluated out of 100 marks "
            "by a panel of three judges based on choreography, synchronization, expression, music "
            "selection, costume, energy, and overall impact."
        ),
        "category": Event.CATEGORY_DANCE,
        "program_group": Event.GROUP_INTER_COLLEGIATE,
        "day": Event.DAY_TWO,
        "audience": "COLLEGE",
        "eligibility": "Open exclusively to College students (UG & PG). Each college may register any number of teams.",
        "date": date(2027, 1, 16),
        "event_date": date(2027, 1, 16),
        "date_display": "16 January 2027 (Day 2)",
        "time": "10:30 AM",
        "venue": "Main Auditorium",
        "poster": "/images/fest/event-cultural.webp",
        "registration_fee": PROVISIONAL_FEE,
        "fee_note": PROVISIONAL_FEE_NOTE,
        "spot_registration": "Not available",
        "team_size": "6–12 members",
        "registration_mode": Event.REG_MODE_TEAM,
        "min_team_size": 6,
        "max_team_size": 12,
        "is_fixed_team_size": False,
        "no_registration_message": "",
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
            "leader_label": "Team Leader",
            "institution_label": "Name of the College",
            "class_course_label": "Course / Department",
            "participant_fields_mode": "list",
            "per_participant_details": False,
            "show_class_course": True,
        },
        "prize_pool": "₹16,000",
        "prize_breakdown": "Includes Best Choreography & Best Costume awards",
        "highlights": "\n".join([
            "Beat Blast — cinematic and fusion group dance showcase for collegiate teams.",
            "Single-round group dance competition with 5–7 minutes performance time.",
            "Evaluated out of 100 marks by three judges on choreography, synchronization, expression, music selection, costume, energy & overall impact.",
            "Special awards for Best Choreography and Best Costume.",
        ]),
        "rule_sections": [
            {
                "heading": "Rules & Guidelines",
                "items": [
                    "Open exclusively to College students on 16/01/2027. Each college may register any number of teams.",
                    "Team size: 6 to 12 members per team.",
                    "Each performance must be between 5 and 7 minutes.",
                    "Audio tracks must be submitted in MP3 format prior to competition; offensive or inappropriate lyrics are prohibited.",
                    "Costumes and props must be safe, decent, and appropriate. Vulgar movements, dangerous stunts, fire, sharp objects, hazardous props, and political, religious, or discriminatory content are banned.",
                    "Report at least 30 minutes before scheduled time. Highest total marks wins; judges' decision is final.",
                ],
            },
        ],
        "faculty_coordinators": [
            {"name": "Dr Aswathy S A", "role": "Teacher Coordinator", "phone": "9995832728"},
        ],
        "student_coordinators": [
            {"name": "Ms Amritha S S", "role": "Student Coordinator", "phone": "7356931535"},
        ],
        "registration_requirements": "\n".join([
            "Submit MP3 audio track prior to competition; include Course & Semester and upload College ID.",
        ]),
        "is_registration_open": True,
    },
    {
        "slug": "mindscape",
        "title": "Mindscape",
        "event_name": "Mindscape",
        "subtitle": "PSYCHOLOGY & SOCIAL WORK COMPETITION — \"Think. Feel. Understand. Create.\"",
        "description": (
            "A four-round psychology- and social work-based competition that encourages college students "
            "to explore human behaviour, empathy, mental health awareness, creativity, critical thinking, "
            "and social responsibility through a 2-minute frozen tableau (Unspoken Narratives), public "
            "awareness advertisement (Empathetic Ads), 60–90 second awareness video (Reel for a Cause), "
            "and 30-minute fictional psychological case analysis (Mind Detective)."
        ),
        "category": Event.CATEGORY_LITERARY,
        "program_group": Event.GROUP_INTER_COLLEGIATE,
        "day": Event.DAY_TWO,
        "audience": "COLLEGE",
        "eligibility": "Exclusively for College students (UG & PG), 5 members per team.",
        "date": date(2027, 1, 16),
        "event_date": date(2027, 1, 16),
        "date_display": "16 January 2027 (Day 2)",
        "time": "10:00 AM",
        "venue": "Seminar Hall",
        "poster": "/images/fest/event-quiz-biz.svg",
        "registration_fee": PROVISIONAL_FEE,
        "fee_note": PROVISIONAL_FEE_NOTE,
        "spot_registration": "To be confirmed",
        "team_size": "5 members per team",
        "registration_mode": Event.REG_MODE_TEAM,
        "min_team_size": 5,
        "max_team_size": 5,
        "is_fixed_team_size": True,
        "no_registration_message": "",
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
            "leader_label": "Team Leader",
            "institution_label": "Name of the College",
            "class_course_label": "Course / Department",
            "participant_fields_mode": "list",
            "per_participant_details": False,
            "show_class_course": True,
        },
        "prize_pool": "₹10,000",
        "prize_breakdown": "",
        "highlights": "\n".join([
            "Four creative psychology & social work rounds: Unspoken Narratives, Empathetic Ads, Reel for a Cause, and Mind Detective.",
            "Apply psychological concepts to real-world issues and promote mental health awareness.",
            "Certificates for the winners.",
        ]),
        "rule_sections": [
            {
                "heading": "Four Competitive Rounds",
                "items": [
                    "Unspoken Narratives: 2-minute frozen tableau (no spoken dialogue permitted).",
                    "Empathetic Ads: Impactful public awareness advertisement.",
                    "Reel for a Cause: 60–90 second awareness video (submission deadline confirmed by coordinators).",
                    "Mind Detective: 30-minute fictional psychological case analysis using only provided evidence (not assumptions).",
                ],
            },
            {
                "heading": "Rules & Guidelines",
                "items": [
                    "Open exclusively to College students; 5 members per team.",
                    "All entries, performances, and videos must be original without unauthorised copyrighted material.",
                    "Offensive, discriminatory, stigmatising, or misleading content—including mocking mental health conditions or unsupported diagnoses—is strictly banned.",
                    "Judges' decision is final and binding.",
                ],
            },
        ],
        "faculty_coordinators": [
            {"name": "Arathy Chandran", "role": "Teacher Coordinator", "phone": "9400511232"},
            {"name": "Gopika Prasannan", "role": "Teacher Coordinator", "phone": "7902659738"},
        ],
        "student_coordinators": [
            {"name": "Ashik S", "role": "Student Coordinator", "phone": "6282278116"},
            {"name": "Ann Jose", "role": "Student Coordinator", "phone": "8281653085"},
        ],
        "registration_requirements": "\n".join([
            "One form submitted by Team Leader for all 5 team members (include Course & Semester).",
            "College ID upload & Reel for a Cause submission instructions provided upon registration.",
        ]),
        "is_registration_open": True,
    },
    {
        "slug": "synergy-360-best-management-team",
        "title": "SYNERGY 360° — Best Management Team",
        "event_name": "SYNERGY 360° — Best Management Team",
        "subtitle": "Best Manager / Best Management Team Contest",
        "description": (
            "The Best Management Team Contest, organized as part of VIBRANZA 2027 at Christ College, "
            "Vizhinjam, aims to identify and nurture managerial talents, leadership qualities, and "
            "entrepreneurial skills among students from various colleges. Participate individually or "
            "as a team of 2–4 members across four dynamic rounds testing strategic thinking, "
            "decision-making, and leadership."
        ),
        "category": Event.CATEGORY_MANAGEMENT,
        "program_group": Event.GROUP_INTER_COLLEGIATE,
        "day": Event.DAY_TWO,
        "audience": "COLLEGE",
        "eligibility": "Open to both Undergraduate (UG) and Postgraduate (PG) students (Individual or 2–4 members per team).",
        "date": date(2027, 1, 16),
        "event_date": date(2027, 1, 16),
        "date_display": "16 January 2027 (Day 2)",
        "time": "9:30 AM (Spot registration open till 9:00 AM)",
        "venue": "AV Room",
        "poster": "/images/fest/event-strategy.svg",
        "registration_fee": PROVISIONAL_FEE,
        "fee_note": PROVISIONAL_FEE_NOTE,
        "spot_registration": "Available till 9:00 AM",
        "team_size": "Individual or 2–4 members",
        "registration_mode": Event.REG_MODE_DUAL,
        "min_team_size": 2,
        "max_team_size": 4,
        "is_fixed_team_size": False,
        "no_registration_message": "",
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
            "leader_label": "Team Leader",
            "solo_participant_label": "Participant",
            "institution_label": "Name of the College",
            "class_course_label": "Course / Department",
            "participant_fields_mode": "list",
            "per_participant_details": False,
            "show_class_course": True,
        },
        "prize_pool": "₹10,000",
        "prize_breakdown": "",
        "highlights": "\n".join([
            "Register as an Individual or as a Group of 2 to 4 members.",
            "Four dynamic rounds testing strategic thinking, decision-making, and teamwork under strict time limits.",
            "Real-world managerial exposure and direct feedback from an expert judging panel.",
        ]),
        "rule_sections": [
            {
                "heading": "Rules & Guidelines",
                "items": [
                    "Open to both undergraduate (UG) and postgraduate (PG) students from all colleges.",
                    "Complete registration before commencement (spot registration available till 9:00 AM).",
                    "Participate either as an Individual or in Groups of 2 to 4 candidates; compete in all four prescribed rounds.",
                    "Strictly adhere to time limits prescribed for each round; malpractice, unfair means, or misconduct leads to disqualification.",
                    "Winner determined by cumulative scores across all four rounds; ties resolved by committee and judges. Judges' decision is final and binding.",
                ],
            },
        ],
        "faculty_coordinators": [
            {"name": "Dr. Roshan R", "role": "Teacher Coordinator", "phone": "9947189363"},
        ],
        "student_coordinators": [
            {"name": "Krishna Rawat", "role": "Student Coordinator", "phone": "8866048516"},
        ],
        "registration_requirements": "\n".join([
            "Choose Individual or Group (2–4 members); include Course/Department & Semester and upload College ID.",
        ]),
        "is_registration_open": True,
    },
    {
        "slug": "fashion-fiesta",
        "title": "FASHION FIESTA",
        "event_name": "FASHION FIESTA",
        "subtitle": "Theme-Based Runway & Styling Competition",
        "description": (
            "Fashion Fiesta is a team-based fashion competition that provides students with an "
            "opportunity to demonstrate creativity, teamwork, fashion knowledge, styling skills "
            "and confidence through only two simple rounds."
        ),
        "category": Event.CATEGORY_FASHION,
        "program_group": Event.GROUP_INTER_COLLEGIATE,
        "day": Event.DAY_TWO,
        "audience": "COLLEGE",
        "eligibility": "Undergraduate & Postgraduate college students — Inter-Collegiate (6–10 members per team).",
        "date": date(2027, 1, 16),
        "event_date": date(2027, 1, 16),
        "date_display": "16 January 2027 (Day 2)",
        "time": "9:30 AM onwards",
        "venue": "TBA",
        "poster": "/images/fest/event-arts.webp",
        "registration_fee": PROVISIONAL_FEE,
        "fee_note": PROVISIONAL_FEE_NOTE,
        "spot_registration": "No spot registration",
        "team_size": "6–10 members",
        "registration_mode": Event.REG_MODE_TEAM,
        "min_team_size": 6,
        "max_team_size": 10,
        "is_fixed_team_size": False,
        "no_registration_message": "",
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
            "institution_label": "Name of the College",
            "class_course_label": "Class / Course / Department",
            "participant_fields_mode": "list",
            "per_participant_details": False,
            "show_class_course": True,
        },
        "prize_pool": "₹16,000",
        "prize_breakdown": "",
        "highlights": "\n".join([
            "Creative Walk — showcase unique outfits, personal style, and creative fashion choices.",
            "Group Ramp Walk — walk together showcasing coordination and teamwork.",
            "Theme-based styling, final pose, and group photographs.",
            "Two simple rounds: Ramp Walk & Question Answering Session.",
        ]),
        "rule_sections": [
            {
                "heading": "Rounds & Guidelines",
                "items": [
                    "Round 1 – Ramp Walk: Each team presents its members through a ramp walk; evaluated on stage presence and outfit presentation.",
                    "Round 2 – Question Answering Session: Participants explain the concept, creativity, and significance of their costumes.",
                    "Questions will cover fashion, styling, current trends, and sustainability; team members answer as instructed by organisers.",
                    "No spot registration; teams consist of 6–10 members.",
                ],
            },
        ],
        "faculty_coordinators": [
            {"name": "Dr Arunima Raj", "role": "Teacher Coordinator", "phone": "7356571829"},
        ],
        "student_coordinators": [
            {"name": "Ashmi", "role": "Student Coordinator", "phone": "9400396372"},
            {"name": "Buddhan", "role": "Student Coordinator", "phone": "8113859634"},
        ],
        "registration_requirements": "\n".join([
            "Pre-registration required (no spot registration); upload College ID.",
        ]),
        "is_registration_open": True,
    },
    {
        "slug": "ipl-auction",
        "title": "IPL AUCTION",
        "event_name": "IPL AUCTION",
        "subtitle": "THE ULTIMATE CRICKET TEAM-BUILDING CHALLENGE",
        "description": (
            "IPL Auction is an exciting team-based competition where participants experience the thrill "
            "of an Indian Premier League-style player auction. Teams compete against each other to build "
            "a strong and balanced cricket squad by bidding for players within a fixed virtual budget of "
            "₹100 crores. Participants must use their cricket knowledge, strategic thinking, decision-making "
            "and budget-management skills to create a competitive team."
        ),
        "category": Event.CATEGORY_MANAGEMENT,
        "program_group": Event.GROUP_INTER_COLLEGIATE,
        "day": Event.DAY_TWO,
        "audience": "COLLEGE",
        "eligibility": "Day 2 Inter-Collegiate (3–5 members per team).",
        "date": date(2027, 1, 16),
        "event_date": date(2027, 1, 16),
        "date_display": "16 January 2027 (Day 2)",
        "time": "TBA",
        "venue": "TBA",
        "poster": "/images/fest/event-strategy.svg",
        "registration_fee": PROVISIONAL_FEE,
        "fee_note": PROVISIONAL_FEE_NOTE,
        "spot_registration": "TBA",
        "team_size": "3–5 members",
        "registration_mode": Event.REG_MODE_TEAM,
        "min_team_size": 3,
        "max_team_size": 5,
        "is_fixed_team_size": False,
        "no_registration_message": "",
        "form_config": {
            "show_semester": True,
            "semester_required": False,
            "show_team_name": False,
            "show_alt_contact": False,
            "show_payment_qr": False,
            "payment_required": False,
            "show_payment_fields": True,
            "show_id_upload": False,
            "id_upload_multiple": False,
            "id_upload_label": "",
            "require_declaration": False,
            "leader_label": "Team Leader",
            "institution_label": "College / Institution Name",
            "whatsapp_label": "WhatsApp / Contact Number",
            "class_course_label": "Class / Course",
            "participant_fields_mode": "list",
            "per_participant_details": False,
            "show_class_course": True,
        },
        "prize_pool": "₹7,000",
        "prize_breakdown": "",
        "highlights": "\n".join([
            "Experience an IPL-style live player auction.",
            "Build your dream cricket team within a ₹100 Crore virtual budget.",
            "Compete through strategic bidding and budget management.",
            "Test cricket knowledge, squad planning, and decision-making under pressure.",
        ]),
        "rule_sections": [
            {
                "heading": "Squad Size, Budget & Category Limits",
                "items": [
                    "Team Size: 3–5 members | Virtual Budget: ₹100 Crores per team (cannot be exceeded).",
                    "Squad Size: Build a squad of 15–18 players within the allocated budget and time limit.",
                    "Batsmen: Minimum 5 – Maximum 7 players.",
                    "Bowlers: Minimum 5 – Maximum 7 players.",
                    "Wicketkeepers: Minimum 1 – Maximum 3 players.",
                    "All-rounders: Minimum 2 – Maximum 4 players.",
                ],
            },
            {
                "heading": "Auction Rules & Judging Criteria",
                "items": [
                    "Raise bids clearly; highest valid bidder wins. Once \"SOLD\" is announced, players cannot be transferred.",
                    "Do not interrupt the auction or cause disturbances; auctioneer's & judges' decisions are final.",
                    "Judging Criteria: Team balance & player selection, effective budget management, smart bidding strategies, overall squad strength, cricket knowledge & teamwork.",
                    "Category limits, budget, and squad size are subject to organiser confirmation.",
                ],
            },
        ],
        "faculty_coordinators": [
            {"name": "Mr Ambadi", "role": "Teacher Coordinator", "phone": "9446616608"},
        ],
        "student_coordinators": [
            {"name": "Mr Jyothi Amudev VM", "role": "Student Coordinator", "phone": "8078798095"},
            {"name": "Mr Ijas", "role": "Student Coordinator", "phone": "8891680759"},
        ],
        "registration_requirements": "\n".join([
            "College/Institution name, Team Leader Email & WhatsApp/Contact, 3–5 participant names & Class/Course.",
            "Payment Screenshot & Transaction ID are optional (if applicable); no QR code or ID upload required.",
        ]),
        "is_registration_open": True,
    },
    {
        "slug": "spot-choreography",
        "title": "SPOT CHOREOGRAPHY",
        "event_name": "SPOT CHOREOGRAPHY",
        "subtitle": "Solo Improvisational Spot Dance Challenge",
        "description": (
            "A single-round solo dance challenge where each participant performs to a surprise fusion "
            "song played on the spot. It tests improvisation, rhythm, and stage presence."
        ),
        "category": Event.CATEGORY_DANCE,
        "program_group": Event.GROUP_INTER_COLLEGIATE,
        "day": Event.DAY_TWO,
        "audience": "COLLEGE",
        "eligibility": "Open exclusively to college students (Solo event).",
        "date": date(2027, 1, 16),
        "event_date": date(2027, 1, 16),
        "date_display": "16 January 2027 (Day 2)",
        "time": "11:00 AM onwards",
        "venue": "Mini Auditorium",
        "poster": "/images/fest/event-cultural.webp",
        "registration_fee": PROVISIONAL_FEE,
        "fee_note": PROVISIONAL_FEE_NOTE,
        "spot_registration": "Spot Registration and Pre-registration Available",
        "team_size": "1 (Solo)",
        "registration_mode": Event.REG_MODE_SOLO,
        "min_team_size": 1,
        "max_team_size": 1,
        "is_fixed_team_size": True,
        "no_registration_message": "",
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
            "leader_label": "Participant",
            "institution_label": "Name of the College",
            "class_course_label": "Class / Course / Department",
            "participant_fields_mode": "list",
            "per_participant_details": False,
            "show_class_course": True,
        },
        "prize_pool": "₹7,000",
        "prize_breakdown": "",
        "highlights": "\n".join([
            "Solo event with a single competitive round (no prelims or finals).",
            "No preparation time — surprise fusion song starts once participant enters the stage.",
            "Judged on creativity & improvisation, rhythm & music sense, expression & stage presence, and overall impact.",
        ]),
        "rule_sections": [
            {
                "heading": "Rules & Guidelines",
                "items": [
                    "Report 30 minutes before event timing; late reporting leads to disqualification.",
                    "A surprise fusion song is played for each participant (not the same song for all participants).",
                    "Any dance style or fusion is allowed. Vulgar moves or costumes are strictly prohibited.",
                    "Props are not allowed.",
                    "Judging criteria: Creativity & improvisation, rhythm & music sense, expression & stage presence, overall impact.",
                    "Judges' decision is final and binding; misbehaviour or breach of rules leads to disqualification.",
                ],
            },
        ],
        "faculty_coordinators": [
            {"name": "Aarcha G L", "role": "Teacher Coordinator", "phone": "9895308628"},
        ],
        "student_coordinators": [
            {"name": "Meghna", "role": "Student Coordinator", "phone": "9072972188"},
            {"name": "Sheba", "role": "Student Coordinator", "phone": "7907276028"},
        ],
        "registration_requirements": "\n".join([
            "Single-participant registration; upload College ID and report 30 minutes before 11:00 AM.",
        ]),
        "is_registration_open": True,
    },
    {
        "slug": "pitch-mind-ai-techvortex",
        "title": "PITCH MIND AI — TECHVORTEX",
        "event_name": "PITCH MIND AI — TECHVORTEX",
        "subtitle": "College-Level AI Innovation & Pitching Competition",
        "description": (
            "A three-round college-level AI innovation and pitching competition open to undergraduate "
            "and postgraduate students across all streams—including Engineering, Arts & Science, and "
            "Management—that encourages critical thinking, real-world problem-solving, technical "
            "innovation, and entrepreneurial pitching. Teams tackle practical challenges through a "
            "Problem Identification round (or a debugging round if entries are high), a functional "
            "AI Solution Building phase, and a final Pitch Presentation to an expert judging panel."
        ),
        "category": Event.CATEGORY_TECHNICAL,
        "program_group": Event.GROUP_INTER_COLLEGIATE,
        "day": Event.DAY_TWO,
        "audience": "COLLEGE",
        "eligibility": "Open to students from all colleges (Engineering, Arts & Science, Management, etc.). 3 members from the same institution.",
        "date": date(2027, 1, 16),
        "event_date": date(2027, 1, 16),
        "date_display": "16 January 2027 (Day 2)",
        "time": "10:30 AM",
        "venue": "Computer Lab",
        "poster": "/images/fest/event-robotics.webp",
        "registration_fee": PROVISIONAL_FEE,
        "fee_note": PROVISIONAL_FEE_NOTE,
        "spot_registration": "Yes, Available",
        "team_size": "3 members per team",
        "registration_mode": Event.REG_MODE_TEAM,
        "min_team_size": 3,
        "max_team_size": 3,
        "is_fixed_team_size": True,
        "no_registration_message": "",
        "form_config": {
            "show_semester": True,
            "semester_required": True,
            "show_team_name": False,
            "show_alt_contact": False,
            "show_payment_qr": True,
            "payment_required": True,
            "show_id_upload": True,
            "id_upload_multiple": True,
            "id_upload_label": "Upload College ID / Authorisation (All Participants)",
            "require_declaration": False,
            "leader_label": "Team Leader",
            "institution_label": "Name of the College",
            "class_course_label": "Class / Course / Department",
            "participant_fields_mode": "separate_after_leader",
            "per_participant_details": False,
            "show_class_course": True,
        },
        "prize_pool": "₹10,000",
        "prize_breakdown": "1st Prize: ₹6,000 + Certificate • 2nd Prize: ₹3,000 + Certificate • 3rd Prize: ₹1,000 + Certificate",
        "highlights": "\n".join([
            "Three dynamic rounds testing innovation and pitching skills.",
            "Explore Artificial Intelligence, problem-solving, and product ideation.",
            "Practical rounds: Problem Identification, AI Solution Building, and Final Pitching.",
            "Apply AI concepts to real-world problems and build working prototypes.",
            "Cash prizes worth ₹10,000 + Certificates for winners.",
        ]),
        "rule_sections": [
            {
                "heading": "Eligibility & Rounds",
                "items": [
                    "Open to college students across all streams (Engineering, Arts & Science, Management, etc.). Teams of 3 from the same institution.",
                    "Round 1 – Problem Identification (if participating teams are high, Round 1 will be conducted as a debugging round).",
                    "Round 2 – Solution Building: Developing the proposed AI solution.",
                    "Round 3 – Final Pitch Presentation before the expert judging panel.",
                ],
            },
        ],
        "faculty_coordinators": [
            {"name": "Lekshmi Chandran C P", "role": "Faculty Lead", "phone": "7736212081"},
        ],
        "student_coordinators": [
            {"name": "Akhil A", "role": "General Convener (S5 BCA)", "phone": "8304042225"},
            {"name": "Saira Shibli", "role": "General Convener (S5 BCA)", "phone": "8848262491"},
            {"name": "Anna Mary R", "role": "Coordinator (S5 BCA)", "phone": "8304057231"},
            {"name": "Akshay Babu", "role": "Coordinator (S3 BCA)", "phone": "8714971240"},
        ],
        "registration_requirements": "\n".join([
            "College ID / Authorisation Letter required for all 3 participants.",
        ]),
        "is_registration_open": True,
    },
]
