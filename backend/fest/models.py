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

    CATEGORY_CHOICES = [
        (CATEGORY_TECHNICAL, "Technical"),
        (CATEGORY_CULTURAL, "Cultural"),
        (CATEGORY_ARTS, "Arts & Creativity"),
        (CATEGORY_SPORTS, "Sports"),
        (CATEGORY_WORKSHOPS, "Workshops"),
        (CATEGORY_PRO_SHOWS, "Pro Shows"),
        (CATEGORY_GAMING, "Gaming"),
        (CATEGORY_NON_TECHNICAL, "Non-Technical"),
    ]

    DAY_CHOICES = [
        (1, "Day 1"),
        (2, "Day 2"),
    ]

    event_name = models.CharField(max_length=150)
    description = models.TextField()
    category = models.CharField(max_length=32, choices=CATEGORY_CHOICES)
    day = models.PositiveSmallIntegerField(choices=DAY_CHOICES, db_index=True)
    date = models.DateField()
    time = models.CharField(max_length=80)
    venue = models.CharField(max_length=150)
    poster = models.CharField(
        max_length=500,
        blank=True,
        help_text="Relative path or URL to event poster artwork.",
    )
    registration_fee = models.DecimalField(max_digits=8, decimal_places=2, default=0)
    team_size = models.CharField(max_length=80, default="Solo")
    rules = models.TextField(help_text="Newline-separated rules and guidelines.")
    prize_pool = models.CharField(max_length=80, blank=True, default="")
    is_registration_open = models.BooleanField(default=True)

    class Meta:
        ordering = ["day", "id"]

    def __str__(self) -> str:
        return f"Day {self.day} — {self.event_name}"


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
