from django.conf import settings
from rest_framework import serializers

from .models import Event, Registration


class EventSerializer(serializers.ModelSerializer):
    rules_list = serializers.SerializerMethodField()
    highlights_list = serializers.SerializerMethodField()
    requirements_list = serializers.SerializerMethodField()
    day_label = serializers.SerializerMethodField()
    registrations_count = serializers.IntegerField(source="registrations.count", read_only=True)

    class Meta:
        model = Event
        fields = [
            "id",
            "event_name",
            "subtitle",
            "description",
            "category",
            "program_group",
            "day",
            "day_label",
            "audience",
            "eligibility",
            "games",
            "date",
            "date_display",
            "time",
            "venue",
            "poster",
            "registration_fee",
            "fee_note",
            "spot_registration",
            "team_size",
            "highlights",
            "highlights_list",
            "rules",
            "rules_list",
            "rule_sections",
            "prize_pool",
            "prize_breakdown",
            "faculty_coordinators",
            "student_coordinators",
            "registration_requirements",
            "requirements_list",
            "is_registration_open",
            "registrations_count",
        ]

    def get_rules_list(self, obj: Event) -> list[str]:
        return [line.strip() for line in (obj.rules or "").splitlines() if line.strip()]

    def get_highlights_list(self, obj: Event) -> list[str]:
        return [line.strip() for line in (obj.highlights or "").splitlines() if line.strip()]

    def get_requirements_list(self, obj: Event) -> list[str]:
        return [line.strip() for line in (obj.registration_requirements or "").splitlines() if line.strip()]

    def get_day_label(self, obj: Event) -> str:
        if obj.day == Event.DAY_BOTH:
            return "Both Days"
        return f"Day 0{obj.day}"


class RegistrationCreateSerializer(serializers.Serializer):
    full_name = serializers.CharField(max_length=150)
    department = serializers.CharField(max_length=120)
    email = serializers.EmailField()
    event = serializers.PrimaryKeyRelatedField(queryset=Event.objects.all())

    def validate_full_name(self, value: str) -> str:
        cleaned = value.strip()
        if len(cleaned) < 2:
            raise serializers.ValidationError("Please enter your full name (at least 2 characters).")
        return cleaned

    def validate_department(self, value: str) -> str:
        cleaned = value.strip()
        if len(cleaned) < 2:
            raise serializers.ValidationError("Please enter your department.")
        return cleaned

    def validate_email(self, value: str) -> str:
        return value.strip().lower()

    def validate(self, attrs):
        event = attrs["event"]
        email = attrs["email"]

        if not event.is_registration_open:
            raise serializers.ValidationError(
                {"event": f"Registration for {event.event_name} is currently closed."}
            )

        if Registration.objects.filter(email=email, event=event).exists():
            raise serializers.ValidationError(
                {
                    "non_field_errors": [
                        f"{email} is already registered for {event.event_name}."
                    ]
                }
            )

        return attrs


class TicketSerializer(serializers.ModelSerializer):
    event = EventSerializer(read_only=True)
    qr_code_url = serializers.SerializerMethodField()
    pdf_download_url = serializers.SerializerMethodField()
    fest_name = serializers.SerializerMethodField()
    college_name = serializers.SerializerMethodField()

    class Meta:
        model = Registration
        fields = [
            "id",
            "ticket_id",
            "full_name",
            "department",
            "email",
            "event",
            "qr_code_url",
            "pdf_download_url",
            "fest_name",
            "college_name",
            "registration_date",
            "registration_status",
        ]

    def get_qr_code_url(self, obj: Registration) -> str | None:
        if not obj.qr_code:
            return None
        request = self.context.get("request")
        if request:
            return request.build_absolute_uri(obj.qr_code.url)
        return obj.qr_code.url

    def get_pdf_download_url(self, obj: Registration) -> str:
        request = self.context.get("request")
        path = f"/api/tickets/{obj.ticket_id}/pdf/"
        if request:
            return request.build_absolute_uri(path)
        return path

    def get_fest_name(self, obj: Registration) -> str:
        return settings.FEST_NAME

    def get_college_name(self, obj: Registration) -> str:
        return settings.COLLEGE_NAME
