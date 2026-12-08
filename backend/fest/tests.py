from unittest.mock import patch

from django.contrib.auth import get_user_model
from django.core.exceptions import ValidationError
from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import TestCase
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APIClient

from .models import (
    EmailOTP,
    Event,
    GalleryImage,
    IndividualWinner,
    Participant,
    Registration,
    SiteConfiguration,
    Sponsor,
    Staff,
    TeamStanding,
)

User = get_user_model()


class SimplifiedFestModelTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.event1 = Event.objects.create(
            event_name="Code Sprint",
            description="Individual coding competition",
            category=Event.CATEGORY_TECHNICAL,
            day=Event.DAY_TWO,
            participation_type=Event.PARTICIPATION_INDIVIDUAL,
            min_team_size=1,
            max_team_size=1,
            registration_fee=100,
            fee_basis=Event.FEE_PER_PARTICIPANT,
            is_visible=True,
            is_registration_open=True,
        )
        self.event2 = Event.objects.create(
            event_name="Robo Wars",
            description="Team robotics competition",
            category=Event.CATEGORY_TECHNICAL,
            day=Event.DAY_TWO,
            participation_type=Event.PARTICIPATION_TEAM,
            min_team_size=2,
            max_team_size=4,
            registration_fee=400,
            fee_basis=Event.FEE_PER_TEAM,
            is_visible=True,
            is_registration_open=True,
        )

    def test_participant_school_and_college_validation(self):
        school_p = Participant(
            full_name="Asha",
            email="asha@school.edu",
            category=Participant.CATEGORY_SCHOOL,
            school_name="",
            student_class="12th",
        )
        with self.assertRaises(ValidationError):
            school_p.full_clean()

        college_p = Participant.objects.create(
            full_name="Rahul",
            email="rahul@college.edu",
            category=Participant.CATEGORY_COLLEGE,
            college_name="Christ College",
            department="BCA",
            semester="S4",
        )
        self.assertEqual(college_p.institution_name, "Christ College")
        self.assertEqual(college_p.school_name, "")

    @patch("fest.views_auth.verify_firebase_id_token")
    def test_firebase_login_and_no_duplicate_profile(self, mock_verify):
        mock_verify.return_value = {
            "uid": "fb-uid-123",
            "email": "student@example.com",
            "name": "Student One",
            "email_verified": True,
        }
        res1 = self.client.post(
            reverse("auth-firebase"),
            {
                "id_token": "fake-token",
                "category": "COLLEGE",
                "institution_name": "Christ College",
                "class_course_dept": "BSc CS",
                "semester": "S2",
                "whatsapp_number": "9999999999",
            },
            format="json",
        )
        self.assertEqual(res1.status_code, status.HTTP_200_OK)
        self.assertEqual(Participant.objects.filter(email="student@example.com").count(), 1)

        # Logging in again with same Firebase account should not create a duplicate
        res2 = self.client.post(
            reverse("auth-firebase"),
            {"id_token": "fake-token"},
            format="json",
        )
        self.assertEqual(res2.status_code, status.HTTP_200_OK)
        self.assertEqual(Participant.objects.filter(email="student@example.com").count(), 1)

    def test_email_otp_login(self):
        res_req = self.client.post(
            reverse("auth-otp-request"),
            {
                "email": "otpuser@example.com",
                "purpose": EmailOTP.PURPOSE_REGISTER,
                "full_name": "OTP User",
                "whatsapp_number": "9876543210",
                "category": "COLLEGE",
                "institution_name": "Christ College",
                "class_course_dept": "BBA",
                "semester": "S1",
            },
            format="json",
        )
        self.assertEqual(res_req.status_code, status.HTTP_200_OK)
        otp_rec = EmailOTP.objects.filter(email="otpuser@example.com").first()
        self.assertIsNotNone(otp_rec)

    def test_individual_and_team_registration_and_qr_checkin(self):
        user = User.objects.create_user(username="leader@example.com", email="leader@example.com")
        participant = Participant.objects.create(
            user=user,
            full_name="Marcus",
            email="leader@example.com",
            whatsapp_number="9999999999",
            category=Participant.CATEGORY_COLLEGE,
            college_name="Christ College",
            department="CS",
            semester="S4",
        )
        self.client.force_authenticate(user=user)

        # 1. Individual registration
        res_ind = self.client.post(
            reverse("registration-create"),
            {
                "event": self.event1.id,
                "registration_type": Registration.TYPE_INDIVIDUAL,
                "leader_name": "Marcus",
                "leader_email": "leader@example.com",
                "leader_whatsapp": "9999999999",
                "accepted_rules": True,
            },
            format="json",
        )
        self.assertEqual(res_ind.status_code, status.HTTP_201_CREATED)
        reg_ind = Registration.objects.get(ticket_id=res_ind.data["ticket_id"])
        self.assertIsNotNone(reg_ind.qr_token)

        # 2. Duplicate individual registration prevented
        res_dup = self.client.post(
            reverse("registration-create"),
            {
                "event": self.event1.id,
                "registration_type": Registration.TYPE_INDIVIDUAL,
                "leader_name": "Marcus",
                "leader_email": "leader@example.com",
                "leader_whatsapp": "9999999999",
                "accepted_rules": True,
            },
            format="json",
        )
        self.assertEqual(res_dup.status_code, status.HTTP_400_BAD_REQUEST)

        # 3. Team registration with JSONField team_members
        team_members = [
            {"name": "Marcus", "email": "marcus@example.com"},
            {"name": "Rahul", "email": "rahul@example.com"},
            {"name": "Arun", "email": "arun@example.com"},
        ]
        res_team = self.client.post(
            reverse("registration-create"),
            {
                "event": self.event2.id,
                "registration_type": Registration.TYPE_TEAM,
                "team_name": "CyberBots",
                "leader_name": "Marcus",
                "leader_email": "leader@example.com",
                "leader_whatsapp": "9999999999",
                "team_size": 3,
                "team_members": team_members,
                "accepted_rules": True,
            },
            format="json",
        )
        self.assertEqual(res_team.status_code, status.HTTP_201_CREATED)
        reg_team = Registration.objects.get(ticket_id=res_team.data["ticket_id"])
        self.assertEqual(len(reg_team.team_members), 3)
        self.assertEqual(reg_team.attendance_status, Registration.ATTENDANCE_PENDING)

        # 4. Volunteer permissions & QR check-in
        vol_user = User.objects.create_user(username="vol1", email="vol1@example.com")
        vol_staff = Staff.objects.create(
            user=vol_user,
            full_name="Volunteer One",
            email="vol1@example.com",
            role=Staff.ROLE_VOLUNTEER,
        )
        vol_staff.assigned_events.add(self.event2)  # Only assigned to event2

        self.client.force_authenticate(user=vol_user)

        # Unassigned event1 -> 403
        res_forbidden = self.client.post(
            reverse("attendance-mark"),
            {"qr_token": reg_ind.qr_token},
            format="json",
        )
        self.assertEqual(res_forbidden.status_code, status.HTTP_403_FORBIDDEN)

        # Assigned event2 -> 200 PRESENT
        res_checkin = self.client.post(
            reverse("attendance-mark"),
            {"qr_token": reg_team.qr_token},
            format="json",
        )
        self.assertEqual(res_checkin.status_code, status.HTTP_200_OK)
        reg_team.refresh_from_db()
        self.assertEqual(reg_team.attendance_status, Registration.ATTENDANCE_PRESENT)
        self.assertEqual(reg_team.checked_in_by, vol_staff)

        # Duplicate check-in -> 409 CONFLICT
        res_dup_checkin = self.client.post(
            reverse("attendance-mark"),
            {"qr_token": reg_team.qr_token},
            format="json",
        )
        self.assertEqual(res_dup_checkin.status_code, status.HTTP_409_CONFLICT)

    def test_site_configuration_and_gallery_sponsor(self):
        cfg = SiteConfiguration.get_solo()
        self.assertTrue(cfg.is_site_visible)
        Sponsor.objects.create(name="Acme Corp", tier=Sponsor.TIER_TITLE, is_visible=True)
        self.assertEqual(Sponsor.objects.filter(is_visible=True).count(), 1)
        self.assertEqual(GalleryImage.objects.count(), 0)

    def test_coordinator_login_and_dashboard_date_filters(self):
        import datetime as dt

        self.event1.event_date = dt.date(2027, 1, 16)
        self.event1.save(update_fields=["event_date"])

        coord_user = User.objects.create_user(
            username="coord1", email="coord1@example.com", password="secret123"
        )
        coord_staff = Staff.objects.create(
            user=coord_user,
            full_name="Coordinator One",
            email="coord1@example.com",
            role=Staff.ROLE_COORDINATOR,
        )
        coord_staff.assigned_events.add(self.event1)

        Registration.objects.create(
            event=self.event1,
            registration_type=Registration.TYPE_INDIVIDUAL,
            leader_name="Alice",
            leader_email="alice@example.com",
            accepted_rules=True,
        )
        Registration.objects.create(
            event=self.event2,
            registration_type=Registration.TYPE_INDIVIDUAL,
            leader_name="Bob",
            leader_email="bob@example.com",
            accepted_rules=True,
        )

        # Login via staffLogin endpoint
        login_res = self.client.post(
            reverse("auth-staff-login"),
            {"identifier": "coord1@example.com", "password": "secret123"},
            format="json",
        )
        self.assertEqual(login_res.status_code, status.HTTP_200_OK)
        self.assertEqual(login_res.data["role"], Staff.ROLE_COORDINATOR)
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {login_res.data['token']}")

        # Scoped to event1 only
        regs_res = self.client.get(reverse("dashboard-registrations"))
        self.assertEqual(regs_res.status_code, status.HTTP_200_OK)
        self.assertEqual(regs_res.data["total"], 1)
        reg_id = regs_res.data["results"][0]["id"]

        # Date filter matching event_date (2027-01-16)
        match_date = self.client.get(
            reverse("dashboard-registrations"),
            {"date": "2027-01-16", "date_scope": "event"},
        )
        self.assertEqual(match_date.status_code, status.HTTP_200_OK)
        self.assertEqual(match_date.data["total"], 1)

        # Date range excluding event_date
        miss_date = self.client.get(
            reverse("dashboard-registrations"),
            {"date_from": "2027-01-17", "date_scope": "event"},
        )
        self.assertEqual(miss_date.status_code, status.HTTP_200_OK)
        self.assertEqual(miss_date.data["total"], 0)

        # Patch attendance_status -> PRESENT
        patch_res = self.client.patch(
            reverse("dashboard-registration-detail", kwargs={"pk": reg_id}),
            {"attendance_status": Registration.ATTENDANCE_PRESENT},
            format="json",
        )
        self.assertEqual(patch_res.status_code, status.HTTP_200_OK)
        self.assertEqual(patch_res.data["attendance_status"], Registration.ATTENDANCE_PRESENT)

        # Export CSV and Excel (.xlsx) with active filters
        csv_res = self.client.get(
            reverse("dashboard-export-csv"),
            {"date": "2027-01-16", "date_scope": "event", "attendance_status": Registration.ATTENDANCE_PRESENT},
        )
        self.assertEqual(csv_res.status_code, status.HTTP_200_OK)
        self.assertIn("text/csv", csv_res["Content-Type"])
        self.assertIn(b"Alice", csv_res.content)
        self.assertNotIn(b"Bob", csv_res.content)

        # Export CSV excluding non-matching filter
        empty_csv = self.client.get(
            reverse("dashboard-export-csv"),
            {"date_from": "2027-01-17", "date_scope": "event"},
        )
        self.assertEqual(empty_csv.status_code, status.HTTP_200_OK)
        self.assertNotIn(b"Alice", empty_csv.content)

        xlsx_res = self.client.get(
            reverse("dashboard-export-xlsx"),
            {"date": "2027-01-16", "date_scope": "event"},
        )
        self.assertEqual(xlsx_res.status_code, status.HTTP_200_OK)
        self.assertIn("spreadsheetml.sheet", xlsx_res["Content-Type"])
        self.assertGreater(len(xlsx_res.content), 100)

    def test_leaderboard_winners_and_dynamic_gallery(self):
        cfg = SiteConfiguration.get_solo()
        cfg.day1_leaderboard_published = True
        cfg.day2_leaderboard_published = False
        cfg.day1_gallery_mode = SiteConfiguration.MODE_PUBLIC
        cfg.day2_gallery_mode = SiteConfiguration.MODE_HIDDEN
        cfg.save()

        TeamStanding.objects.create(day=1, team_name="Alpha FC", college_name="College A", wins=2, points=18, is_published=True)
        TeamStanding.objects.create(day=1, team_name="Beta Titans", college_name="College B", wins=4, points=32, is_published=True)
        TeamStanding.objects.create(day=1, team_name="Hidden Squad", college_name="College C", wins=5, points=50, is_published=False)
        TeamStanding.objects.create(day=2, team_name="Day2 Team", college_name="College D", wins=1, points=10, is_published=True)

        lb_res = self.client.get(reverse("leaderboard-list"))
        self.assertEqual(lb_res.status_code, status.HTTP_200_OK)
        self.assertTrue(lb_res.data["day1"]["published"])
        self.assertEqual(len(lb_res.data["day1"]["standings"]), 2)
        self.assertEqual(lb_res.data["day1"]["standings"][0]["team_name"], "Beta Titans")
        self.assertEqual(lb_res.data["day1"]["standings"][0]["rank"], 1)
        self.assertFalse(lb_res.data["day2"]["published"])
        self.assertEqual(lb_res.data["day2"]["standings"], [])

        # Individual winners + duplicate position constraint + SiteConfiguration day gating
        tiny_img = SimpleUploadedFile("winner.gif", b"GIF89a\x01\x00\x01\x00\x80\x00\x00\x00\x00\x00\xff\xff\xff!\xf9\x04\x01\x00\x00\x00\x00,\x00\x00\x00\x00\x01\x00\x01\x00\x00\x02\x02D\x01\x00;", content_type="image/gif")
        IndividualWinner.objects.create(
            event=self.event1,
            day=1,
            position=1,
            participant_name="Aarav",
            institution_name="Team Alpha",
            photo=tiny_img,
            is_published=True,
        )
        IndividualWinner.objects.create(
            event=self.event2,
            day=2,
            position=1,
            participant_name="Meera",
            institution_name="Team Beta",
            is_published=True,
        )
        from django.db import IntegrityError, transaction
        with self.assertRaises(IntegrityError):
            with transaction.atomic():
                IndividualWinner.objects.create(
                    event=self.event1,
                    day=1,
                    position=1,
                    participant_name="Duplicate",
                    institution_name="Test",
                )

        win_res = self.client.get(reverse("winners-list"))
        self.assertEqual(win_res.status_code, status.HTTP_200_OK)
        # Only Day 1 is visible because day2_gallery_mode = MODE_HIDDEN
        self.assertEqual(len(win_res.data["events"]), 1)
        self.assertEqual(win_res.data["events"][0]["winners"][0]["participant_name"], "Aarav")

        # Dynamic gallery: Day 1 visible, Day 2 hidden by SiteConfiguration, Common visible when is_visible=True
        g_img1 = SimpleUploadedFile("g1.gif", b"GIF89a\x01\x00\x01\x00\x80\x00\x00\x00\x00\x00\xff\xff\xff!\xf9\x04\x01\x00\x00\x00\x00,\x00\x00\x00\x00\x01\x00\x01\x00\x00\x02\x02D\x01\x00;", content_type="image/gif")
        g_img2 = SimpleUploadedFile("g2.gif", b"GIF89a\x01\x00\x01\x00\x80\x00\x00\x00\x00\x00\xff\xff\xff!\xf9\x04\x01\x00\x00\x00\x00,\x00\x00\x00\x00\x01\x00\x01\x00\x00\x02\x02D\x01\x00;", content_type="image/gif")
        g_img3 = SimpleUploadedFile("g3.gif", b"GIF89a\x01\x00\x01\x00\x80\x00\x00\x00\x00\x00\xff\xff\xff!\xf9\x04\x01\x00\x00\x00\x00,\x00\x00\x00\x00\x01\x00\x01\x00\x00\x02\x02D\x01\x00;", content_type="image/gif")
        GalleryImage.objects.create(title="D1 Stage", day=1, gallery_type="GENERAL", category="Stage", image=g_img1, is_visible=True)
        GalleryImage.objects.create(title="D2 Winner", day=2, gallery_type="COMPETITION", event=self.event2, category="Award Ceremony", image=g_img2, is_visible=True)
        GalleryImage.objects.create(title="Draft Photo", day=0, gallery_type="GENERAL", category="Campus", image=g_img3, is_visible=False)

        gal_res = self.client.get(reverse("gallery-list"))
        self.assertEqual(gal_res.status_code, status.HTTP_200_OK)
        self.assertTrue(gal_res.data["visibility"]["day1_gallery_visible"])
        self.assertFalse(gal_res.data["visibility"]["day2_gallery_visible"])
        self.assertEqual(len(gal_res.data["images"]), 1)
        self.assertEqual(len(gal_res.data["day1_images"]), 1)
        self.assertEqual(len(gal_res.data["day2_images"]), 0)

    def test_staff_admin_create_with_password_and_login(self):
        from django.contrib.admin.sites import AdminSite
        from django.test import RequestFactory
        from .admin import StaffAdmin

        admin_site = AdminSite()
        staff_admin = StaffAdmin(Staff, admin_site)
        form = StaffAdmin.StaffAdminForm(
            data={
                "full_name": "Prof. Priya",
                "email": "priya@christcollege.edu",
                "role": Staff.ROLE_COORDINATOR,
                "is_active": True,
                "login_username": "prof_priya",
                "login_password": "StrongPassword@2027",
                "assigned_events": [self.event1.id],
            }
        )
        self.assertTrue(form.is_valid(), form.errors)
        obj = form.save(commit=False)
        req = RequestFactory().post("/admin/fest/staff/add/")
        req.user = User.objects.create_superuser("admin_test", "admin@test.com", "pw")
        staff_admin.save_model(req, obj, form, change=False)
        form.save_m2m()

        # Login with username
        res_u = self.client.post(
            reverse("auth-staff-login"),
            {"identifier": "prof_priya", "password": "StrongPassword@2027"},
            format="json",
        )
        self.assertEqual(res_u.status_code, status.HTTP_200_OK)
        self.assertEqual(res_u.data["role"], Staff.ROLE_COORDINATOR)
        self.assertEqual(res_u.data["scoped_event_ids"], [self.event1.id])

        # Login with email
        res_e = self.client.post(
            reverse("auth-staff-login"),
            {"identifier": "priya@christcollege.edu", "password": "StrongPassword@2027"},
            format="json",
        )
        self.assertEqual(res_e.status_code, status.HTTP_200_OK)

    def test_volunteer_can_view_assigned_event_registrations_in_dashboard(self):
        vol_user = User.objects.create_user(
            username="vol_dash", email="voldash@example.com", password="pw"
        )
        vol_staff = Staff.objects.create(
            user=vol_user,
            full_name="Dash Volunteer",
            email="voldash@example.com",
            role=Staff.ROLE_VOLUNTEER,
        )
        vol_staff.assigned_events.add(self.event1)

        Registration.objects.create(
            event=self.event1,
            registration_type=Registration.TYPE_INDIVIDUAL,
            leader_name="Student Assigned",
            leader_email="assigned@example.com",
            accepted_rules=True,
        )
        Registration.objects.create(
            event=self.event2,
            registration_type=Registration.TYPE_INDIVIDUAL,
            leader_name="Student Other",
            leader_email="other@example.com",
            accepted_rules=True,
        )

        login_res = self.client.post(
            reverse("auth-staff-login"),
            {"identifier": "vol_dash", "password": "pw"},
            format="json",
        )
        self.assertEqual(login_res.status_code, status.HTTP_200_OK)
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {login_res.data['token']}")

        ov_res = self.client.get(reverse("dashboard-overview"))
        self.assertEqual(ov_res.status_code, status.HTTP_200_OK)
        self.assertEqual(ov_res.data["stats"]["total_registrations"], 1)

        reg_res = self.client.get(reverse("dashboard-registrations"))
        self.assertEqual(reg_res.status_code, status.HTTP_200_OK)
        self.assertEqual(reg_res.data["total"], 1)
        self.assertEqual(reg_res.data["results"][0]["leader_name"], "Student Assigned")
