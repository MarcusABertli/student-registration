from django.db import models


class Event(models.Model):
    CATEGORY_TECHNICAL = "Technical"
    CATEGORY_CULTURAL = "Cultural"
    CATEGORY_ARTS = "Arts & Creativity"
    CATEGORY_SPORTS = "Sports"
    CATEGORY_WORKSHOPS = "Workshops"
    CATEGORY_PRO_SHOWS = "Pro Shows"
    CATEGORY_GAMING = "Gaming"
    CATEGORY_NON_TECHNICAL = "Non-Technical"
    CATEGORY_LITERARY = "Literary & Quiz"
    CATEGORY_MANAGEMENT = "Management"
    CATEGORY_DANCE = "Dance"
    CATEGORY_MUSIC = "Music"
    CATEGORY_FASHION = "Fashion"
    CATEGORY_CINEMA = "Cinematic Arts"

    CATEGORY_CHOICES = [
        (CATEGORY_TECHNICAL, "Technical"),
        (CATEGORY_CULTURAL, "Cultural"),
        (CATEGORY_ARTS, "Arts & Creativity"),
        (CATEGORY_SPORTS, "Sports"),
        (CATEGORY_WORKSHOPS, "Workshops"),
        (CATEGORY_PRO_SHOWS, "Pro Shows"),
        (CATEGORY_GAMING, "Gaming"),
        (CATEGORY_NON_TECHNICAL, "Non-Technical"),
        (CATEGORY_LITERARY, "Literary & Quiz"),
        (CATEGORY_MANAGEMENT, "Management"),
        (CATEGORY_DANCE, "Dance"),
        (CATEGORY_MUSIC, "Music"),
        (CATEGORY_FASHION, "Fashion"),
        (CATEGORY_CINEMA, "Cinematic Arts"),
    ]

    DAY_BOTH = 0
    DAY_ONE = 1
    DAY_TWO = 2

    DAY_CHOICES = [
        (DAY_BOTH, "Both Days"),
        (DAY_ONE, "Day 1"),
        (DAY_TWO, "Day 2"),
    ]

    GROUP_INTER_SCHOOL = "inter_school"
    GROUP_INTER_COLLEGIATE = "inter_collegiate"
    GROUP_OTHER = "other_competitions"
    GROUP_CREATIVE = "creative_competitions"

    PROGRAM_GROUP_CHOICES = [
        (GROUP_INTER_SCHOOL, "Day 01 – Inter-School Competitions (School Level)"),
        (GROUP_INTER_COLLEGIATE, "Day 02 – Inter-Collegiate Competitions (College Level)"),
        (GROUP_OTHER, "Both Days – Other Competitions"),
        (GROUP_CREATIVE, "Both Days – Creative Competitions"),
    ]

    event_name = models.CharField(max_length=150)
    description = models.TextField()
    category = models.CharField(max_length=32, choices=CATEGORY_CHOICES)
    program_group = models.CharField(
        max_length=40,
        choices=PROGRAM_GROUP_CHOICES,
        default=GROUP_INTER_COLLEGIATE,
        db_index=True,
    )
    day = models.PositiveSmallIntegerField(choices=DAY_CHOICES, db_index=True)
    audience = models.CharField(
        max_length=120,
        blank=True,
        default="",
        help_text="Official target level or eligibility summary (e.g. High School & Higher Secondary).",
    )
    games = models.CharField(
        max_length=200,
        blank=True,
        default="",
        help_text="Comma-separated sub-games if applicable (e.g. PES, PUBG, Mini Militia).",
    )
    date = models.DateField(null=True, blank=True)
    date_display = models.CharField(max_length=160, blank=True, default="")
    time = models.CharField(max_length=160, blank=True, default="")
    venue = models.CharField(max_length=150, blank=True, default="")
    poster = models.CharField(
        max_length=500,
        blank=True,
        help_text="Relative path or URL to event poster artwork.",
    )
    subtitle = models.CharField(max_length=220, blank=True, default="")
    eligibility = models.TextField(blank=True, default="")
    spot_registration = models.CharField(max_length=160, blank=True, default="")
    registration_fee = models.DecimalField(
        max_digits=8,
        decimal_places=2,
        null=True,
        blank=True,
    )
    fee_note = models.CharField(max_length=255, blank=True, default="")
    team_size = models.CharField(max_length=120, blank=True, default="")
    highlights = models.TextField(blank=True, default="")
    rules = models.TextField(
        blank=True,
        default="",
        help_text="Optional newline-separated rules and guidelines.",
    )
    rule_sections = models.JSONField(default=list, blank=True)
    prize_pool = models.CharField(max_length=80, blank=True, default="")
    prize_breakdown = models.TextField(blank=True, default="")
    faculty_coordinators = models.JSONField(default=list, blank=True)
    student_coordinators = models.JSONField(default=list, blank=True)
    registration_requirements = models.TextField(blank=True, default="")
    is_registration_open = models.BooleanField(default=True)

    class Meta:
        ordering = ["day", "id"]

    def __str__(self) -> str:
        day_label = "Both Days" if self.day == self.DAY_BOTH else f"Day {self.day}"
        return f"{day_label} — {self.event_name}"


class Registration(models.Model):
    STATUS_CONFIRMED = "CONFIRMED"
    STATUS_PENDING = "PENDING"
    STATUS_CANCELLED = "CANCELLED"

    STATUS_CHOICES = [
        (STATUS_CONFIRMED, "Confirmed"),
        (STATUS_PENDING, "Pending"),
        (STATUS_CANCELLED, "Cancelled"),
    ]

    full_name = models.CharField(max_length=150)
    department = models.CharField(max_length=120)
    email = models.EmailField()
    event = models.ForeignKey(
        Event,
        on_delete=models.CASCADE,
        related_name="registrations",
    )
    ticket_id = models.CharField(max_length=32, unique=True, db_index=True)
    qr_code = models.ImageField(upload_to="qrcodes/", blank=True)
    registration_date = models.DateTimeField(auto_now_add=True)
    registration_status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default=STATUS_CONFIRMED,
    )

    class Meta:
        ordering = ["-registration_date"]
        constraints = [
            models.UniqueConstraint(
                fields=["email", "event"],
                name="unique_email_per_event",
            )
        ]

    def save(self, *args, **kwargs):
        if self.email:
            self.email = self.email.strip().lower()
        super().save(*args, **kwargs)

    def __str__(self) -> str:
        return f"{self.ticket_id} — {self.full_name} ({self.event.event_name})"
