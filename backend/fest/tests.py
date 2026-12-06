from datetime import date

from django.core import mail
from django.core.management import call_command
from django.test import TestCase
from rest_framework.test import APIClient

from fest.models import Event, Registration


class FestAPITestCase(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.day1_event = Event.objects.create(
            event_name="TECHNOVA",
            description="Showcase your technological creativity, innovation and problem-solving skills.",
            category=Event.CATEGORY_TECHNICAL,
            program_group=Event.GROUP_INTER_SCHOOL,
            day=Event.DAY_ONE,
            audience="High School & Higher Secondary",
            poster="/images/fest/event-robotics.webp",
            prize_pool="₹12,000",
            is_registration_open=True,
        )
        self.day2_event = Event.objects.create(
            event_name="DANCE DHAMMAKKA",
            description="Showcase your cinematic dance talent and energy.",
            category=Event.CATEGORY_DANCE,
            program_group=Event.GROUP_INTER_COLLEGIATE,
            day=Event.DAY_TWO,
            audience="Undergraduate & Postgraduate",
            poster="/images/fest/event-cultural.webp",
            prize_pool="₹16,000",
            is_registration_open=True,
        )
        self.both_days_event = Event.objects.create(
            event_name="E-GAMES",
            description="Showcase your teamwork and E-GAMING skills.",
            category=Event.CATEGORY_GAMING,
            program_group=Event.GROUP_OTHER,
            day=Event.DAY_BOTH,
            audience="Open to College Students • Both Days",
            games="PES, PUBG, Mini Militia",
            poster="/images/fest/event-sports.webp",
            prize_pool="₹6,000",
            is_registration_open=True,
        )

    def test_events_endpoints_and_day_filtering(self):
        all_resp = self.client.get("/api/events/")
        self.assertEqual(all_resp.status_code, 200)
        self.assertEqual(len(all_resp.data), 3)

        cat_resp = self.client.get("/api/events/?category=Dance")
        self.assertEqual(cat_resp.status_code, 200)
        self.assertEqual(len(cat_resp.data), 1)
        self.assertEqual(cat_resp.data[0]["event_name"], "DANCE DHAMMAKKA")

        group_resp = self.client.get("/api/events/?program_group=other_competitions")
        self.assertEqual(group_resp.status_code, 200)
        self.assertEqual(len(group_resp.data), 1)
        self.assertEqual(group_resp.data[0]["games"], "PES, PUBG, Mini Militia")
        self.assertEqual(group_resp.data[0]["day_label"], "Both Days")

        d1_resp = self.client.get("/api/events/day/1/")
        self.assertEqual(d1_resp.status_code, 200)
        self.assertEqual(len(d1_resp.data), 1)
        self.assertEqual(d1_resp.data[0]["event_name"], "TECHNOVA")

        d2_resp = self.client.get("/api/events/day/2/")
        self.assertEqual(d2_resp.status_code, 200)
        self.assertEqual(len(d2_resp.data), 1)
        self.assertEqual(d2_resp.data[0]["event_name"], "DANCE DHAMMAKKA")

        detail_resp = self.client.get(f"/api/events/{self.day1_event.id}/")
        self.assertEqual(detail_resp.status_code, 200)
        self.assertEqual(detail_resp.data["prize_pool"], "₹12,000")

    def test_registration_creates_qr_pdf_sends_email_and_blocks_duplicate(self):
        payload = {
            "full_name": "Aarav Menon",
            "department": "BCA Computer Applications",
            "email": "Aarav.Menon@Example.com",
            "event": self.day1_event.id,
        }
        resp = self.client.post("/api/registrations/", payload, format="json")
        self.assertEqual(resp.status_code, 201)
        self.assertTrue(resp.data["email_sent"])
        ticket = resp.data["ticket"]
        ticket_id = ticket["ticket_id"]
        self.assertTrue(ticket_id.startswith("VB27-"))
        self.assertIsNotNone(ticket["qr_code_url"])
        self.assertEqual(ticket["event"]["id"], self.day1_event.id)

        # Verify email sent with PDF attachment
        self.assertEqual(len(mail.outbox), 1)
        self.assertEqual(len(mail.outbox[0].attachments), 1)
        self.assertEqual(mail.outbox[0].attachments[0][2], "application/pdf")

        # Verify duplicate email + same event is blocked (case-insensitive)
        dup_resp = self.client.post(
            "/api/registrations/",
            {
                "full_name": "Aarav Menon",
                "department": "BCA",
                "email": "aarav.menon@example.com",
                "event": self.day1_event.id,
            },
            format="json",
        )
        self.assertEqual(dup_resp.status_code, 400)
        self.assertEqual(Registration.objects.count(), 1)

        # Verify same email CAN register for a different event (including Both Days)
        other_resp = self.client.post(
            "/api/registrations/",
            {
                "full_name": "Aarav Menon",
                "department": "BCA",
                "email": "aarav.menon@example.com",
                "event": self.both_days_event.id,
            },
            format="json",
        )
        self.assertEqual(other_resp.status_code, 201)
        self.assertEqual(Registration.objects.count(), 2)

        # Verify ticket retrieval and PDF download endpoint (also for Both Days event with null date)
        t_resp = self.client.get(f"/api/tickets/{ticket_id}/")
        self.assertEqual(t_resp.status_code, 200)
        self.assertEqual(t_resp.data["ticket_id"], ticket_id)

        both_ticket_id = other_resp.data["ticket"]["ticket_id"]
        pdf_resp = self.client.get(f"/api/tickets/{both_ticket_id}/pdf/")
        self.assertEqual(pdf_resp.status_code, 200)
        self.assertEqual(pdf_resp["Content-Type"], "application/pdf")
        self.assertTrue(pdf_resp.content.startswith(b"%PDF"))

    def test_seed_events_populates_official_24_competitions(self):
        call_command("seed_events")
        self.assertEqual(Event.objects.filter(program_group=Event.GROUP_INTER_SCHOOL).count(), 7)
        self.assertEqual(Event.objects.filter(program_group=Event.GROUP_INTER_COLLEGIATE).count(), 9)
        self.assertEqual(Event.objects.filter(program_group=Event.GROUP_OTHER).count(), 2)
        self.assertEqual(Event.objects.filter(program_group=Event.GROUP_CREATIVE).count(), 6)
        self.assertEqual(Event.objects.count(), 24)
        # Verify shared names exist separately for Day 1 and Day 2 with exact prizes
        d1_dance = Event.objects.get(day=1, event_name="DANCE DHAMMAKKA")
        d2_dance = Event.objects.get(day=2, event_name="DANCE DHAMMAKKA")
        self.assertEqual(d1_dance.prize_pool, "₹14,000")
        self.assertEqual(d2_dance.prize_pool, "₹16,000")
        d1_band = Event.objects.get(day=1, event_name="MUSIC BAND")
        d2_band = Event.objects.get(day=2, event_name="MUSIC BAND")
        self.assertEqual(d1_band.prize_pool, "₹12,000")
        self.assertEqual(d2_band.prize_pool, "₹14,000")

        # Verify resolved dates, provisional ₹100 fees, venues, and coordinator details
        self.assertEqual(Event.objects.filter(registration_fee=100).count(), 24)
        bizquest = Event.objects.get(day=1, event_name="BIZQUEST")
        self.assertEqual(bizquest.date, date(2027, 1, 15))
        self.assertEqual(bizquest.venue, "AV Room")
        self.assertEqual(bizquest.faculty_coordinators[0]["name"], "Dr Aswathy J S")
        tech_war = Event.objects.get(day=2, event_name="TECH WAR")
        self.assertEqual(tech_war.date, date(2027, 1, 16))
        self.assertEqual(tech_war.subtitle, "TECHVORTEX — PITCH MIND AI")
        self.assertEqual(tech_war.faculty_coordinators[0]["name"], "Lekshmi Chandran C P")
        for ev in Event.objects.all():
            blob = f"{ev.description} {ev.eligibility} {ev.date_display} {ev.fee_note} {ev.prize_breakdown} {ev.rules}"
            for forbidden in ("Drive file", "Drive document", "resolved from Poster", "source file", "source doc", "Pending Confirmation"):
                self.assertNotIn(forbidden.lower(), blob.lower(), f"{ev.event_name} still contains {forbidden}")
            for coord in ev.faculty_coordinators + ev.student_coordinators:
                self.assertTrue(any(ch.isdigit() for ch in str(coord.get("phone", ""))))

