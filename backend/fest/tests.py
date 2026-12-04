from datetime import date

from django.core import mail
from django.test import TestCase
from rest_framework.test import APIClient

from fest.models import Event, Registration


class FestAPITestCase(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.day1_event = Event.objects.create(
            event_name="CYBERHACK 24H",
            description="24-hour flagship hackathon.",
            category=Event.CATEGORY_TECHNICAL,
            day=1,
            date=date(2026, 12, 18),
            time="09:30 AM – 05:30 PM",
            venue="Main Arena",
            poster="/images/posters/cyberhack.svg",
            registration_fee="0.00",
            team_size="2 - 4 Members",
            rules="Rule 1\nRule 2",
            is_registration_open=True,
        )
        self.day2_event = Event.objects.create(
            event_name="BGMI OVERDRIVE",
            description="Esports LAN finals.",
            category=Event.CATEGORY_GAMING,
            day=2,
            date=date(2026, 12, 19),
            time="10:00 AM – 04:00 PM",
            venue="Auditorium",
            poster="/images/posters/bgmi.svg",
            registration_fee="200.00",
            team_size="4 Players",
            rules="Rule A\nRule B",
            is_registration_open=True,
        )

    def test_events_endpoints_and_day_filtering(self):
        all_resp = self.client.get("/api/events/")
        self.assertEqual(all_resp.status_code, 200)
        self.assertEqual(len(all_resp.data), 2)

        d1_resp = self.client.get("/api/events/day/1/")
        self.assertEqual(d1_resp.status_code, 200)
        self.assertEqual(len(d1_resp.data), 1)
        self.assertEqual(d1_resp.data[0]["event_name"], "CYBERHACK 24H")

        d2_resp = self.client.get("/api/events/day/2/")
        self.assertEqual(d2_resp.status_code, 200)
        self.assertEqual(len(d2_resp.data), 1)
        self.assertEqual(d2_resp.data[0]["event_name"], "BGMI OVERDRIVE")

        detail_resp = self.client.get(f"/api/events/{self.day1_event.id}/")
        self.assertEqual(detail_resp.status_code, 200)
        self.assertEqual(detail_resp.data["rules_list"], ["Rule 1", "Rule 2"])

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
        self.assertTrue(ticket_id.startswith("NX26-"))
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

        # Verify same email CAN register for a different event
        other_resp = self.client.post(
            "/api/registrations/",
            {
                "full_name": "Aarav Menon",
                "department": "BCA",
                "email": "aarav.menon@example.com",
                "event": self.day2_event.id,
            },
            format="json",
        )
        self.assertEqual(other_resp.status_code, 201)
        self.assertEqual(Registration.objects.count(), 2)

        # Verify ticket retrieval and PDF download endpoint
        t_resp = self.client.get(f"/api/tickets/{ticket_id}/")
        self.assertEqual(t_resp.status_code, 200)
        self.assertEqual(t_resp.data["ticket_id"], ticket_id)

        pdf_resp = self.client.get(f"/api/tickets/{ticket_id}/pdf/")
        self.assertEqual(pdf_resp.status_code, 200)
        self.assertEqual(pdf_resp["Content-Type"], "application/pdf")
        self.assertTrue(pdf_resp.content.startswith(b"%PDF"))
