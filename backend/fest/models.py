import secrets
import uuid

from django.conf import settings
from django.contrib.auth.hashers import check_password, make_password
from django.core.exceptions import ValidationError
from django.db import models
from django.utils import timezone
from django.utils.text import slugify


class Participant(models.Model):
    CATEGORY_SCHOOL = "SCHOOL"
    CATEGORY_COLLEGE = "COLLEGE"
    CATEGORY_CHOICES = [
        (CATEGORY_SCHOOL, "School"),
        (CATEGORY_COLLEGE, "College"),
    ]

    AUTH_FIREBASE = "FIREBASE"
    AUTH_DJANGO = "DJANGO"
    AUTH_CHOICES = [
        (AUTH_FIREBASE, "Firebase Auth"),
        (AUTH_DJANGO, "Django Auth / Email OTP"),
    ]

    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="participant_profile",
    )
    firebase_uid = models.CharField(
        max_length=160, unique=True, null=True, blank=True
    )
    auth_provider = models.CharField(
        max_length=20,
        choices=AUTH_CHOICES,
        default=AUTH_DJANGO,
    )
    full_name = models.CharField(max_length=150)
    email = models.EmailField(unique=True, db_index=True)
    whatsapp_number = models.CharField(max_length=25, blank=True)
    category = models.CharField(
        max_length=20,
        choices=CATEGORY_CHOICES,
        default=CATEGORY_COLLEGE,
        db_index=True,
    )
    # Normalized school / college fields
    school_name = models.CharField(max_length=200, blank=True)
    student_class = models.CharField(max_length=100, blank=True)
    college_name = models.CharField(max_length=200, blank=True)
    department = models.CharField(max_length=160, blank=True)
    semester = models.CharField(max_length=80, blank=True)

    # Compatibility mirror fields used by existing serializers/frontend
    institution_name = models.CharField(max_length=200, blank=True)
    class_course_dept = models.CharField(max_length=160, blank=True)

    email_verified = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at", "full_name"]

    def clean(self):
        super().clean()
        if self.category == self.CATEGORY_SCHOOL:
            if not (self.school_name or self.institution_name):
                raise ValidationError({"school_name": "School name is required for school participants."})
            if not (self.student_class or self.class_course_dept):
                raise ValidationError({"student_class": "Class is required for school participants."})
        elif self.category == self.CATEGORY_COLLEGE:
            if not (self.college_name or self.institution_name):
                raise ValidationError({"college_name": "College name is required for college participants."})

    def save(self, *args, **kwargs):
        if self.email:
            self.email = self.email.strip().lower()
        if self.category == self.CATEGORY_SCHOOL:
            self.school_name = self.school_name or self.institution_name
            self.student_class = self.student_class or self.class_course_dept
            self.institution_name = self.school_name
            self.class_course_dept = self.student_class
            self.college_name = ""
            self.department = ""
            self.semester = ""
        else:
            self.college_name = self.college_name or self.institution_name
            self.department = self.department or self.class_course_dept
            self.institution_name = self.college_name
            self.class_course_dept = self.department
            self.school_name = ""
            self.student_class = ""
        super().save(*args, **kwargs)

    def __str__(self) -> str:
        return f"{self.full_name} <{self.email}> ({self.category})"


class Event(models.Model):
    DAY_BOTH = 0
    DAY_ONE = 1
    DAY_TWO = 2
    DAY_CHOICES = [
        (DAY_ONE, "Day 01 - School Level"),
        (DAY_TWO, "Day 02 - College Level"),
        (DAY_BOTH, "Both Days (Day 01 & Day 02)"),
    ]

    GROUP_INTER_SCHOOL = "inter_school"
    GROUP_INTER_COLLEGIATE = "inter_collegiate"
    GROUP_OTHER = "other_competitions"
    GROUP_CREATIVE = "creative_competitions"
    PROGRAM_GROUP_CHOICES = [
        (GROUP_INTER_SCHOOL, "Inter-School Competitions (Day 01)"),
        (GROUP_INTER_COLLEGIATE, "Inter-Collegiate Level Competitions (Day 02)"),
        (GROUP_OTHER, "Other Competitions (Both Days)"),
        (GROUP_CREATIVE, "Creative Competitions (Both Days)"),
    ]

    CATEGORY_TECHNICAL = "TECHNICAL"
    CATEGORY_CULTURAL = "CULTURAL"
    CATEGORY_DANCE = "DANCE"
    CATEGORY_MUSIC = "MUSIC"
    CATEGORY_FASHION = "FASHION"
    CATEGORY_GAMING = "GAMING"
    CATEGORY_SPORTS = "SPORTS"
    CATEGORY_LITERARY = "LITERARY"
    CATEGORY_MANAGEMENT = "MANAGEMENT"
    CATEGORY_ARTS = "ARTS"
    CATEGORY_CHOICES = [
        (CATEGORY_TECHNICAL, "Technical"),
        (CATEGORY_CULTURAL, "Cultural"),
        (CATEGORY_DANCE, "Dance"),
        (CATEGORY_MUSIC, "Music"),
        (CATEGORY_FASHION, "Fashion"),
        (CATEGORY_MANAGEMENT, "Management"),
        (CATEGORY_LITERARY, "Literary & Quiz"),
        (CATEGORY_SPORTS, "Sports"),
        (CATEGORY_GAMING, "E-Gaming"),
        (CATEGORY_ARTS, "Creative Arts"),
    ]

    PARTICIPATION_INDIVIDUAL = "INDIVIDUAL"
    PARTICIPATION_TEAM = "TEAM"
    PARTICIPATION_BOTH = "BOTH"
    PARTICIPATION_TYPE_CHOICES = [
        (PARTICIPATION_INDIVIDUAL, "Individual"),
        (PARTICIPATION_TEAM, "Team"),
        (PARTICIPATION_BOTH, "Both (Individual or Team)"),
    ]

    FEE_PER_PARTICIPANT = "PER_PARTICIPANT"
    FEE_PER_TEAM = "PER_TEAM"
    FEE_BASIS_CHOICES = [
        (FEE_PER_PARTICIPANT, "Per Participant"),
        (FEE_PER_TEAM, "Per Team"),
    ]

    event_name = models.CharField(max_length=150)
    slug = models.SlugField(max_length=160, unique=True, blank=True)
    title = models.CharField(max_length=200, blank=True)
    subtitle = models.CharField(max_length=255, blank=True)
    description = models.TextField()
    category = models.CharField(
        max_length=20, choices=CATEGORY_CHOICES, default=CATEGORY_TECHNICAL
    )
    program_group = models.CharField(
        max_length=30, choices=PROGRAM_GROUP_CHOICES, default=GROUP_INTER_SCHOOL
    )
    day = models.IntegerField(choices=DAY_CHOICES, default=DAY_ONE)
    event_date = models.DateField(null=True, blank=True)
    date_display = models.CharField(max_length=120, blank=True)
    start_time = models.TimeField(null=True, blank=True)
    end_time = models.TimeField(null=True, blank=True)
    time = models.CharField(max_length=60, default="TBA")
    venue = models.CharField(max_length=150, default="Christ College Campus, Vizhinjam")
    poster = models.URLField(max_length=500, blank=True)

    participation_type = models.CharField(
        max_length=16,
        choices=PARTICIPATION_TYPE_CHOICES,
        default=PARTICIPATION_TEAM,
    )
    min_team_size = models.PositiveIntegerField(default=1)
    max_team_size = models.PositiveIntegerField(default=1)
    is_fixed_team_size = models.BooleanField(default=True)
    team_size = models.CharField(max_length=120, default="TBA")

    registration_fee = models.DecimalField(
        max_digits=8, decimal_places=2, null=True, blank=True
    )
    fee_basis = models.CharField(
        max_length=20,
        choices=FEE_BASIS_CHOICES,
        default=FEE_PER_PARTICIPANT,
    )
    fee_note = models.CharField(max_length=160, blank=True)
    prize_pool = models.CharField(max_length=120, default="TBA")
    prize_breakdown = models.TextField(blank=True)

    rules = models.TextField(blank=True)
    rule_sections = models.JSONField(default=list, blank=True)
    eligibility = models.TextField(blank=True)
    audience = models.CharField(max_length=150, blank=True)
    games = models.CharField(max_length=255, blank=True)
    highlights = models.TextField(blank=True)
    registration_requirements = models.TextField(blank=True)
    spot_registration = models.CharField(max_length=255, blank=True)
    no_registration_message = models.TextField(blank=True)

    registration_open_date = models.DateTimeField(null=True, blank=True)
    registration_close_date = models.DateTimeField(null=True, blank=True)
    is_visible = models.BooleanField(default=True)
    is_registration_open = models.BooleanField(default=True)

    payment_qr_image = models.ImageField(
        upload_to="payment_qr/", blank=True, null=True
    )
    form_config = models.JSONField(default=dict, blank=True)
    whatsapp_invite_link = models.URLField(max_length=500, blank=True)
    committee_name = models.CharField(max_length=160, blank=True)
    student_coordinators = models.JSONField(default=list, blank=True)
    faculty_coordinators = models.JSONField(default=list, blank=True)
    display_order = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["display_order", "day", "id"]

    @property
    def is_active(self) -> bool:
        return self.is_visible

    @property
    def registration_mode(self) -> str:
        if not self.is_registration_open and self.no_registration_message:
            return "NONE"
        mapping = {
            self.PARTICIPATION_INDIVIDUAL: "SOLO",
            self.PARTICIPATION_TEAM: "TEAM",
            self.PARTICIPATION_BOTH: "DUAL",
        }
        return mapping.get(self.participation_type, "TEAM")

    def save(self, *args, **kwargs):
        if not self.title:
            self.title = self.event_name
        if not self.slug:
            base = slugify(self.title or self.event_name) or "event"
            candidate = base
            idx = 2
            while Event.objects.filter(slug=candidate).exclude(pk=self.pk).exists():
                candidate = f"{base}-day-{self.day}" if idx == 2 else f"{base}-{idx}"
                idx += 1
            self.slug = candidate
        super().save(*args, **kwargs)

    def __str__(self) -> str:
        return f"Day {self.day} - {self.title or self.event_name}"


class Staff(models.Model):
    ROLE_TEACHER = "TEACHER"
    ROLE_COORDINATOR = "COORDINATOR"
    ROLE_VOLUNTEER = "VOLUNTEER"
    ROLE_CHOICES = [
        (ROLE_TEACHER, "Teacher"),
        (ROLE_COORDINATOR, "Coordinator"),
        (ROLE_VOLUNTEER, "Volunteer"),
    ]

    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="staff_profile",
    )
    full_name = models.CharField(max_length=150)
    email = models.EmailField(blank=True)
    phone_number = models.CharField(max_length=30, blank=True)
    department = models.CharField(max_length=120, blank=True)
    role = models.CharField(
        max_length=24,
        choices=ROLE_CHOICES,
        default=ROLE_VOLUNTEER,
        db_index=True,
    )
    assigned_events = models.ManyToManyField(
        Event,
        blank=True,
        related_name="assigned_staff",
    )
    committee_name = models.CharField(max_length=160, blank=True)
    is_active = models.BooleanField(default=True)
    can_spot_register = models.BooleanField(default=True)
    can_mark_winners = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "Staff"
        verbose_name_plural = "Staff"
        ordering = ["role", "full_name", "user__username"]

    def save(self, *args, **kwargs):
        if not self.full_name and self.user_id:
            self.full_name = self.user.get_full_name() or self.user.username
        if not self.email and self.user_id:
            self.email = self.user.email
        super().save(*args, **kwargs)

    def __str__(self) -> str:
        return f"{self.full_name or self.user.username} ({self.role})"


class Registration(models.Model):
    STATUS_PENDING = "PENDING"
    STATUS_CONFIRMED = "CONFIRMED"
    STATUS_CANCELLED = "CANCELLED"
    STATUS_CHOICES = [
        (STATUS_PENDING, "Pending"),
        (STATUS_CONFIRMED, "Confirmed"),
        (STATUS_CANCELLED, "Cancelled"),
    ]

    TYPE_INDIVIDUAL = "INDIVIDUAL"
    TYPE_TEAM = "TEAM"
    REGISTRATION_TYPE_CHOICES = [
        (TYPE_INDIVIDUAL, "Individual"),
        (TYPE_TEAM, "Team"),
    ]

    SOURCE_ONLINE = "ONLINE"
    SOURCE_SPOT = "SPOT"
    SOURCE_CHOICES = [
        (SOURCE_ONLINE, "Online Registration"),
        (SOURCE_SPOT, "Spot Desk Registration"),
    ]

    PAYMENT_PENDING = "PENDING"
    PAYMENT_VERIFIED = "VERIFIED"
    PAYMENT_NOT_REQUIRED = "NOT_REQUIRED"
    PAYMENT_SPOT_PAID = "SPOT_PAID"
    PAYMENT_STATUS_CHOICES = [
        (PAYMENT_PENDING, "Pending Verification"),
        (PAYMENT_VERIFIED, "Verified"),
        (PAYMENT_NOT_REQUIRED, "Not Required"),
        (PAYMENT_SPOT_PAID, "Spot Paid"),
    ]

    ATTENDANCE_PENDING = "PENDING"
    ATTENDANCE_PRESENT = "PRESENT"
    ATTENDANCE_STATUS_CHOICES = [
        (ATTENDANCE_PENDING, "Pending"),
        (ATTENDANCE_PRESENT, "Present"),
    ]

    ticket_id = models.CharField(max_length=40, unique=True, blank=True)
    participant = models.ForeignKey(
        Participant,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="registrations",
    )
    event = models.ForeignKey(
        Event, on_delete=models.CASCADE, related_name="registrations"
    )
    registration_type = models.CharField(
        max_length=16,
        choices=REGISTRATION_TYPE_CHOICES,
        default=TYPE_INDIVIDUAL,
    )
    team_name = models.CharField(max_length=150, null=True, blank=True)
    leader_name = models.CharField(max_length=150, blank=True)
    leader_email = models.EmailField(blank=True)
    leader_whatsapp = models.CharField(max_length=25, blank=True)
    alternative_contact = models.CharField(max_length=25, blank=True)
    team_size = models.PositiveIntegerField(default=1)
    team_members = models.JSONField(default=list, blank=True)

    institution_name = models.CharField(max_length=200, blank=True)
    class_course_dept = models.CharField(max_length=160, blank=True)
    semester = models.CharField(max_length=80, blank=True)

    registration_source = models.CharField(
        max_length=12, choices=SOURCE_CHOICES, default=SOURCE_ONLINE
    )
    payment_status = models.CharField(
        max_length=20, choices=PAYMENT_STATUS_CHOICES, default=PAYMENT_PENDING
    )
    payment_reference = models.CharField(max_length=120, blank=True)
    payment_screenshot = models.FileField(
        upload_to="payment_screenshots/", blank=True, null=True
    )

    qr_token = models.CharField(max_length=96, unique=True, null=True, blank=True)
    qr_code = models.ImageField(upload_to="qrcodes/", blank=True, null=True)

    registration_date = models.DateTimeField(auto_now_add=True)
    created_at = models.DateTimeField(default=timezone.now)
    registration_status = models.CharField(
        max_length=20, choices=STATUS_CHOICES, default=STATUS_CONFIRMED
    )
    accepted_rules = models.BooleanField(default=False)

    # Merged Attendance fields
    attendance_status = models.CharField(
        max_length=16,
        choices=ATTENDANCE_STATUS_CHOICES,
        default=ATTENDANCE_PENDING,
        db_index=True,
    )
    checked_in_at = models.DateTimeField(null=True, blank=True)
    checked_in_by = models.ForeignKey(
        Staff,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="checked_in_registrations",
    )

    registered_by_staff = models.ForeignKey(
        Staff,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="spot_registrations_created",
    )

    # Soft-delete support
    is_deleted = models.BooleanField(default=False, db_index=True)
    deleted_at = models.DateTimeField(null=True, blank=True)
    deleted_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="deleted_registrations",
    )
    deletion_reason = models.TextField(blank=True)

    class Meta:
        ordering = ["-created_at", "-registration_date"]
        constraints = [
            models.UniqueConstraint(
                fields=["event", "participant"],
                condition=models.Q(is_deleted=False, participant__isnull=False),
                name="unique_active_participant_per_event",
            ),
            models.UniqueConstraint(
                fields=["event", "leader_email"],
                condition=models.Q(is_deleted=False) & ~models.Q(leader_email=""),
                name="unique_active_leader_email_per_event",
            ),
        ]

    @property
    def participation_type(self) -> str:
        return "SOLO" if self.registration_type == self.TYPE_INDIVIDUAL else "TEAM"

    @property
    def full_name(self) -> str:
        return self.leader_name

    @property
    def email(self) -> str:
        return self.leader_email

    @property
    def transaction_id(self) -> str:
        return self.payment_reference

    def _sync_participant_fields(self):
        if self.participant:
            if not self.leader_name:
                self.leader_name = self.participant.full_name
            if not self.leader_email:
                self.leader_email = self.participant.email
            if not self.leader_whatsapp:
                self.leader_whatsapp = self.participant.whatsapp_number
            if not self.institution_name:
                self.institution_name = self.participant.institution_name
            if not self.class_course_dept:
                self.class_course_dept = self.participant.class_course_dept
            if self.participant.category == Participant.CATEGORY_COLLEGE and not self.semester:
                self.semester = self.participant.semester
            elif self.participant.category == Participant.CATEGORY_SCHOOL:
                self.semester = ""

        if self.leader_email:
            self.leader_email = self.leader_email.strip().lower()

    def save(self, *args, **kwargs):
        self._sync_participant_fields()
        if not self.ticket_id:
            event_code = f"E{self.event_id}" if self.event_id else "EVT"
            unique_part = uuid.uuid4().hex[:8].upper()
            self.ticket_id = f"VB27-{event_code}-{unique_part}"
        if not self.qr_token:
            candidate = secrets.token_urlsafe(32)
            while Registration.objects.filter(qr_token=candidate).exclude(pk=self.pk).exists():
                candidate = secrets.token_urlsafe(32)
            self.qr_token = candidate
        super().save(*args, **kwargs)

    def __str__(self) -> str:
        name = self.team_name or self.leader_name or "Registration"
        return f"{self.ticket_id} - {name} ({self.event.title or self.event.event_name})"


class GalleryImage(models.Model):
    DAY_ONE = 1
    DAY_TWO = 2
    DAY_HIGHLIGHT = 0
    DAY_CHOICES = [
        (DAY_ONE, "Day 01 Gallery"),
        (DAY_TWO, "Day 02 Gallery"),
        (DAY_HIGHLIGHT, "Common / Highlights"),
    ]

    TYPE_GENERAL = "GENERAL"
    TYPE_COMPETITION = "COMPETITION"
    GALLERY_TYPE_CHOICES = [
        (TYPE_GENERAL, "General Event Photograph"),
        (TYPE_COMPETITION, "Competition Photograph"),
    ]

    title = models.CharField(max_length=160)
    caption = models.CharField(max_length=255, blank=True)
    description = models.TextField(blank=True)
    day = models.IntegerField(choices=DAY_CHOICES, default=DAY_ONE, db_index=True)
    gallery_type = models.CharField(
        max_length=20,
        choices=GALLERY_TYPE_CHOICES,
        default=TYPE_GENERAL,
        db_index=True,
    )
    event = models.ForeignKey(
        Event,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="gallery_images",
    )
    category = models.CharField(max_length=64, blank=True, default="Events")
    image = models.ImageField(upload_to="gallery/")
    display_order = models.PositiveIntegerField(default=0)
    is_visible = models.BooleanField(default=True, db_index=True)
    uploaded_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="uploaded_gallery_images",
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["day", "display_order", "-created_at"]

    @property
    def is_active(self) -> bool:
        return self.is_visible

    def __str__(self) -> str:
        return f"Day {self.day} - {self.title}"


class Sponsor(models.Model):
    TIER_PRESENTING = "PRESENTING_PARTNER"
    TIER_TITLE = "TITLE_SPONSOR"
    TIER_INNOVATION = "INNOVATION_PARTNER"
    TIER_TECH = "TECH_PARTNER"
    TIER_AUDIO = "LIVE_AUDIO_PARTNER"
    TIER_GENERAL = "EVENT_PARTNER"
    TIER_CHOICES = [
        (TIER_PRESENTING, "Presenting Partner"),
        (TIER_TITLE, "Title Sponsor"),
        (TIER_INNOVATION, "Innovation Partner"),
        (TIER_TECH, "Technology Partner"),
        (TIER_AUDIO, "Live Stage Audio Partner"),
        (TIER_GENERAL, "Official Partner"),
    ]

    name = models.CharField(max_length=160)
    tier = models.CharField(
        max_length=32, choices=TIER_CHOICES, default=TIER_GENERAL, db_index=True
    )
    tier_label = models.CharField(max_length=120, blank=True)
    logo = models.ImageField(upload_to="sponsors/", blank=True, null=True)
    website_url = models.URLField(max_length=400, blank=True)
    description = models.TextField(blank=True)
    display_order = models.PositiveIntegerField(default=0)
    is_visible = models.BooleanField(default=True, db_index=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["display_order", "name"]

    @property
    def is_active(self) -> bool:
        return self.is_visible

    def save(self, *args, **kwargs):
        if not self.tier_label:
            self.tier_label = self.get_tier_display().upper()
        super().save(*args, **kwargs)

    def __str__(self) -> str:
        return f"{self.name} ({self.tier_label or self.tier})"


class SiteConfiguration(models.Model):
    MODE_AUTO = "AUTO"
    MODE_PUBLIC = "PUBLIC"
    MODE_HIDDEN = "HIDDEN"
    VISIBILITY_MODE_CHOICES = [
        (MODE_AUTO, "Automatic (IST Date Rules)"),
        (MODE_PUBLIC, "Force Public (Visible Now)"),
        (MODE_HIDDEN, "Force Hidden (Coming Soon / Locked)"),
    ]

    fest_name = models.CharField(max_length=120, default="VIBRANZA // 2027")
    timezone_name = models.CharField(max_length=64, default="Asia/Kolkata")
    fest_start_at = models.DateTimeField()
    fest_end_at = models.DateTimeField()
    day1_date = models.DateField()
    day2_date = models.DateField()

    is_site_visible = models.BooleanField(default=True)
    is_events_visible = models.BooleanField(default=True)
    is_gallery_visible = models.BooleanField(default=True)
    is_sponsors_visible = models.BooleanField(default=True)
    is_registration_open = models.BooleanField(default=True)
    day1_leaderboard_published = models.BooleanField(default=False)
    day2_leaderboard_published = models.BooleanField(default=False)

    day1_gallery_mode = models.CharField(
        max_length=12, choices=VISIBILITY_MODE_CHOICES, default=MODE_AUTO
    )
    day2_gallery_mode = models.CharField(
        max_length=12, choices=VISIBILITY_MODE_CHOICES, default=MODE_AUTO
    )
    schedule_mode = models.CharField(
        max_length=12,
        choices=VISIBILITY_MODE_CHOICES,
        default=MODE_HIDDEN,
    )
    post_event_gallery_visible = models.BooleanField(default=True)
    post_event_schedule_visible = models.BooleanField(default=True)
    coming_soon_message = models.TextField(
        default="Live Event-Day Gallery & Schedule unlock automatically during VIBRANZA 2027 (15 & 16 January 2027 IST) or when published by Main Administration."
    )

    default_payment_qr_image = models.ImageField(
        upload_to="payment_qr/", blank=True, null=True
    )
    default_upi_id = models.CharField(
        max_length=120, default="shynialbert-1@okaxis"
    )
    default_upi_name = models.CharField(max_length=120, default="Shyni Viju")

    updated_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="+",
    )
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "Site Configuration"
        verbose_name_plural = "Site Configuration"

    @classmethod
    def get_solo(cls):
        import datetime as dt
        from zoneinfo import ZoneInfo

        tz = ZoneInfo("Asia/Kolkata")
        obj, created = cls.objects.get_or_create(
            pk=1,
            defaults={
                "fest_start_at": dt.datetime(2027, 1, 15, 8, 30, tzinfo=tz),
                "fest_end_at": dt.datetime(2027, 1, 16, 22, 0, tzinfo=tz),
                "day1_date": dt.date(2027, 1, 15),
                "day2_date": dt.date(2027, 1, 16),
                "schedule_mode": cls.MODE_HIDDEN,
                "default_payment_qr_image": "payment_qr/shyni-viju-upi.jpg",
                "default_upi_id": getattr(settings, "DEFAULT_UPI_ID", "shynialbert-1@okaxis"),
                "default_upi_name": getattr(settings, "DEFAULT_UPI_NAME", "Shyni Viju"),
            },
        )
        if created and not obj.default_payment_qr_image:
            obj.default_payment_qr_image = "payment_qr/shyni-viju-upi.jpg"
            obj.save(update_fields=["default_payment_qr_image"])
        return obj

    def __str__(self) -> str:
        return f"SiteConfiguration ({self.fest_name})"


class TeamStanding(models.Model):
    DAY_ONE = 1
    DAY_TWO = 2
    DAY_CHOICES = [
        (DAY_ONE, "Day 01"),
        (DAY_TWO, "Day 02"),
    ]

    day = models.IntegerField(choices=DAY_CHOICES, default=DAY_ONE, db_index=True)
    team_name = models.CharField(max_length=160)
    college_name = models.CharField(max_length=200, blank=True)
    logo = models.ImageField(upload_to="team_logos/", blank=True, null=True)
    wins = models.PositiveIntegerField(default=0)
    points = models.IntegerField(default=0)
    matches_played = models.PositiveIntegerField(default=0)
    event = models.ForeignKey(
        Event,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="team_standings",
    )
    is_published = models.BooleanField(default=True, db_index=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["day", "-points", "-wins", "team_name"]

    def __str__(self) -> str:
        return f"Day {self.day} | {self.team_name} ({self.points} pts)"


class TeamMatch(models.Model):
    DAY_ONE = 1
    DAY_TWO = 2
    DAY_CHOICES = [
        (DAY_ONE, "Day 01"),
        (DAY_TWO, "Day 02"),
    ]

    STATUS_LIVE = "LIVE"
    STATUS_FINAL = "FINAL"
    STATUS_UPCOMING = "UPCOMING"
    STATUS_CHOICES = [
        (STATUS_LIVE, "Live"),
        (STATUS_FINAL, "Final"),
        (STATUS_UPCOMING, "Upcoming"),
    ]

    day = models.IntegerField(choices=DAY_CHOICES, default=DAY_ONE, db_index=True)
    event = models.ForeignKey(
        Event,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="team_matches",
    )
    competition_name = models.CharField(max_length=160, default="Championship Match")
    match_label = models.CharField(max_length=120, blank=True, default="Match day 1")
    team_a_name = models.CharField(max_length=120)
    team_a_logo = models.ImageField(upload_to="team_logos/", blank=True, null=True)
    team_a_score = models.PositiveIntegerField(default=0)
    team_b_name = models.CharField(max_length=120)
    team_b_logo = models.ImageField(upload_to="team_logos/", blank=True, null=True)
    team_b_score = models.PositiveIntegerField(default=0)
    status = models.CharField(
        max_length=16, choices=STATUS_CHOICES, default=STATUS_LIVE, db_index=True
    )
    match_time = models.CharField(max_length=80, blank=True, default="Full Time")
    is_published = models.BooleanField(default=True, db_index=True)
    display_order = models.PositiveIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["day", "display_order", "-updated_at"]

    def __str__(self) -> str:
        return f"Day {self.day} | {self.team_a_name} {self.team_a_score} - {self.team_b_score} {self.team_b_name}"


class IndividualWinner(models.Model):
    DAY_ONE = 1
    DAY_TWO = 2
    DAY_CHOICES = [
        (DAY_ONE, "Day 01"),
        (DAY_TWO, "Day 02"),
    ]

    POSITION_FIRST = 1
    POSITION_SECOND = 2
    POSITION_THIRD = 3
    POSITION_CHOICES = [
        (POSITION_FIRST, "1st Place"),
        (POSITION_SECOND, "2nd Place"),
        (POSITION_THIRD, "3rd Place"),
    ]

    event = models.ForeignKey(
        Event,
        on_delete=models.CASCADE,
        related_name="individual_winners",
    )
    day = models.IntegerField(choices=DAY_CHOICES, default=DAY_ONE, db_index=True)
    position = models.PositiveSmallIntegerField(choices=POSITION_CHOICES)
    participant = models.ForeignKey(
        Participant,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="winner_awards",
    )
    participant_name = models.CharField(max_length=150)
    institution_name = models.CharField(max_length=200)
    photo = models.ImageField(upload_to="winners/", blank=True, null=True)
    is_published = models.BooleanField(default=False, db_index=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["day", "event__display_order", "event__event_name", "position"]
        constraints = [
            models.UniqueConstraint(
                fields=["event", "position"],
                name="unique_winner_position_per_event",
            )
        ]

    def save(self, *args, **kwargs):
        if self.event_id and self.day not in {self.DAY_ONE, self.DAY_TWO}:
            self.day = self.event.day if self.event.day in {1, 2} else self.DAY_ONE
        super().save(*args, **kwargs)

    def __str__(self) -> str:
        return f"{self.event.event_name} - {self.get_position_display()}: {self.participant_name}"


# ---------------------------------------------------------------------------
# Supporting authentication models (not core fest management models)
# ---------------------------------------------------------------------------

class AuthToken(models.Model):
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="auth_tokens",
    )
    token_hash = models.CharField(max_length=64, unique=True)
    label = models.CharField(max_length=64, default="web")
    expires_at = models.DateTimeField()
    last_used_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def is_expired(self) -> bool:
        return timezone.now() >= self.expires_at

    def __str__(self) -> str:
        return f"Token({self.user.username}, {self.label})"


class EmailOTP(models.Model):
    PURPOSE_REGISTER = "PARTICIPANT_REGISTER"
    PURPOSE_LOGIN = "PARTICIPANT_LOGIN"

    email = models.EmailField(db_index=True)
    purpose = models.CharField(max_length=32, default=PURPOSE_REGISTER)
    otp_hash = models.CharField(max_length=255)
    pending_profile = models.JSONField(default=dict, blank=True)
    expires_at = models.DateTimeField()
    attempt_count = models.PositiveIntegerField(default=0)
    max_attempts = models.PositiveIntegerField(default=5)
    last_sent_at = models.DateTimeField(default=timezone.now)
    consumed_at = models.DateTimeField(null=True, blank=True)
    ip_address = models.GenericIPAddressField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def set_otp(self, raw_otp: str):
        self.otp_hash = make_password(raw_otp)

    def verify_otp(self, raw_otp: str) -> bool:
        if not self.otp_hash or self.consumed_at is not None:
            return False
        if timezone.now() >= self.expires_at:
            return False
        return check_password(raw_otp, self.otp_hash)

    def __str__(self) -> str:
        return f"OTP({self.email}, {self.purpose})"


class SiteMediaAsset(models.Model):
    """Images/video for the public site, uploaded through Django admin.

    Keys used by the frontend:
      hero-frame-01..61  scroll-scrubbed hero frames
      hero-photo-01..24  event-scroll hero photos
      hero-video, hero-poster
    """

    KIND_HERO_FRAME = "HERO_FRAME"
    KIND_HERO_PHOTO = "HERO_PHOTO"
    KIND_VIDEO = "VIDEO"
    KIND_OTHER = "OTHER"
    KIND_CHOICES = [
        (KIND_HERO_FRAME, "Hero frame (scroll sequence)"),
        (KIND_HERO_PHOTO, "Hero photo (event scroll)"),
        (KIND_VIDEO, "Video"),
        (KIND_OTHER, "Other"),
    ]

    key = models.SlugField(max_length=80, unique=True)
    kind = models.CharField(max_length=20, choices=KIND_CHOICES, default=KIND_OTHER)
    file = models.FileField(upload_to="site_assets/")
    order = models.PositiveIntegerField(default=0)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["kind", "order", "key"]

    def __str__(self) -> str:
        return self.key
