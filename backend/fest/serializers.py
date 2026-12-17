import json
from django.conf import settings
from django.db.models import Q
from rest_framework import serializers

from .models import (
    ContactMessage,
    Event,
    GalleryImage,
    IndividualWinner,
    Participant,
    Registration,
    SiteConfiguration,
    Sponsor,
    TeamMatch,
    TeamStanding,
)


def _normalize_email(value: str) -> str:
    return (value or "").strip().lower()


class FlexibleJSONField(serializers.JSONField):
    """Accept both JSON strings (from FormData) and native Python lists/dicts."""

    def to_internal_value(self, data):
        if isinstance(data, str):
            raw = data.strip()
            if not raw:
                return [] if self.default is list else {}
            try:
                data = json.loads(raw)
            except json.JSONDecodeError as exc:
                raise serializers.ValidationError("Invalid JSON format.") from exc
        return super().to_internal_value(data)


class ParticipantSerializer(serializers.ModelSerializer):
    id_card_url = serializers.SerializerMethodField()

    class Meta:
        model = Participant
        fields = [
            "id",
            "full_name",
            "email",
            "whatsapp_number",
            "category",
            "school_name",
            "student_class",
            "college_name",
            "department",
            "semester",
            "institution_name",
            "class_course_dept",
            "id_card_url",
            "email_verified",
            "created_at",
        ]
        read_only_fields = ["id", "email", "email_verified", "created_at"]

    def get_id_card_url(self, obj):
        if not obj.id_card:
            return None
        request = self.context.get("request")
        return request.build_absolute_uri(obj.id_card.url) if request else obj.id_card.url


class ParticipantRegistrationPayloadSerializer(serializers.Serializer):
    full_name = serializers.CharField(max_length=150)
    email = serializers.EmailField()
    whatsapp_number = serializers.CharField(max_length=25)
    category = serializers.ChoiceField(choices=Participant.CATEGORY_CHOICES)
    institution_name = serializers.CharField(max_length=200, required=False, allow_blank=True)
    class_course_dept = serializers.CharField(max_length=160, required=False, allow_blank=True)
    school_name = serializers.CharField(max_length=200, required=False, allow_blank=True)
    student_class = serializers.CharField(max_length=100, required=False, allow_blank=True)
    college_name = serializers.CharField(max_length=200, required=False, allow_blank=True)
    department = serializers.CharField(max_length=160, required=False, allow_blank=True)
    semester = serializers.CharField(max_length=80, required=False, allow_blank=True)

    def validate(self, attrs):
        attrs["email"] = _normalize_email(attrs["email"])
        category = attrs["category"]
        if category == Participant.CATEGORY_SCHOOL:
            school = (attrs.get("school_name") or attrs.get("institution_name") or "").strip()
            cls = (attrs.get("student_class") or attrs.get("class_course_dept") or "").strip()
            if not school:
                raise serializers.ValidationError({"school_name": "School name is required for school participants."})
            if not cls:
                raise serializers.ValidationError({"student_class": "Class is required for school participants."})
            attrs["school_name"] = school
            attrs["student_class"] = cls
            attrs["institution_name"] = school
            attrs["class_course_dept"] = cls
            attrs["semester"] = ""
        else:
            college = (attrs.get("college_name") or attrs.get("institution_name") or "").strip()
            dept = (attrs.get("department") or attrs.get("class_course_dept") or "").strip()
            if not college:
                raise serializers.ValidationError({"college_name": "College name is required for college participants."})
            if not dept:
                raise serializers.ValidationError({"department": "Department/Course is required for college participants."})
            if not (attrs.get("semester") or "").strip():
                raise serializers.ValidationError({"semester": "Semester / Year is required for college participants."})
            attrs["college_name"] = college
            attrs["department"] = dept
            attrs["institution_name"] = college
            attrs["class_course_dept"] = dept
        return attrs


class EventSerializer(serializers.ModelSerializer):
    payment_qr_url = serializers.SerializerMethodField()
    upi_id = serializers.SerializerMethodField()
    upi_name = serializers.SerializerMethodField()
    is_active = serializers.BooleanField(source="is_visible", read_only=True)
    registration_mode = serializers.CharField(read_only=True)
    audience_mode = serializers.CharField(read_only=True)

    class Meta:
        model = Event
        fields = [
            "id",
            "slug",
            "event_name",
            "title",
            "subtitle",
            "summary",
            "description",
            "category",
            "program_group",
            "day",
            "audience_mode",
            "event_date",
            "date_display",
            "time",
            "venue",
            "registration_fee",
            "fee_note",
            "prize_pool",
            "prize_breakdown",
            "team_size",
            "participation_type",
            "registration_mode",
            "min_team_size",
            "max_team_size",
            "is_fixed_team_size",
            "no_registration_message",
            "payment_qr_url",
            "upi_id",
            "upi_name",
            "form_config",
            "whatsapp_invite_link",
            "committee_name",
            "display_order",
            "is_visible",
            "is_active",
            "audience",
            "eligibility",
            "games",
            "highlights",
            "rules",
            "rule_sections",
            "registration_requirements",
            "spot_registration",
            "student_coordinators",
            "faculty_coordinators",
            "is_registration_open",
            "is_spot_registration_only",
        ]

    def get_payment_qr_url(self, obj):
        request = self.context.get("request")
        cfg = SiteConfiguration.get_solo()
        if cfg.default_payment_qr_image:
            url = cfg.default_payment_qr_image.url
            return request.build_absolute_uri(url) if request else url
        return "/images/fest/payment-qr.png"

    def get_upi_id(self, obj):
        cfg = SiteConfiguration.get_solo()
        return cfg.default_upi_id or getattr(settings, "DEFAULT_UPI_ID", "")

    def get_upi_name(self, obj):
        cfg = SiteConfiguration.get_solo()
        return cfg.default_upi_name or getattr(settings, "DEFAULT_UPI_NAME", "")


class DashboardEventSerializer(EventSerializer):
    class Meta(EventSerializer.Meta):
        fields = EventSerializer.Meta.fields


class RegistrationTicketSerializer(serializers.ModelSerializer):
    event = EventSerializer(read_only=True)
    participant = ParticipantSerializer(read_only=True)
    qr_code_url = serializers.SerializerMethodField()
    id_card_url = serializers.SerializerMethodField()
    checked_in_by_name = serializers.SerializerMethodField()
    # Compatibility aliases for frontend
    participation_type = serializers.CharField(read_only=True)
    participants_data = serializers.JSONField(source="team_members", read_only=True)
    transaction_id = serializers.CharField(source="payment_reference", read_only=True)
    full_name = serializers.CharField(source="leader_name", read_only=True)
    email = serializers.CharField(source="leader_email", read_only=True)

    class Meta:
        model = Registration
        fields = [
            "id",
            "ticket_id",
            "qr_token",
            "qr_code_url",
            "id_card_url",
            "event",
            "participant",
            "registration_type",
            "participation_type",
            "full_name",
            "email",
            "institution_name",
            "team_name",
            "leader_name",
            "leader_email",
            "leader_whatsapp",
            "alternative_contact",
            "team_size",
            "team_members",
            "participants_data",
            "class_course_dept",
            "semester",
            "payment_status",
            "payment_reference",
            "transaction_id",
            "payment_screenshot",
            "registration_source",
            "registration_status",
            "attendance_status",
            "checked_in_at",
            "checked_in_by_name",
            "accepted_rules",
            "registration_date",
            "created_at",
            "is_deleted",
        ]

    def get_qr_code_url(self, obj):
        if not obj.qr_code:
            return None
        request = self.context.get("request")
        return request.build_absolute_uri(obj.qr_code.url) if request else obj.qr_code.url

    def get_id_card_url(self, obj):
        if not obj.id_card:
            return None
        request = self.context.get("request")
        return request.build_absolute_uri(obj.id_card.url) if request else obj.id_card.url

    def get_checked_in_by_name(self, obj):
        if not obj.checked_in_by:
            return None
        return obj.checked_in_by.full_name or obj.checked_in_by.user.username


class RegistrationCreateSerializer(serializers.ModelSerializer):
    team_members = FlexibleJSONField(required=False, default=list)
    participants_data = FlexibleJSONField(required=False, write_only=True)
    participation_type = serializers.CharField(required=False, write_only=True)
    transaction_id = serializers.CharField(required=False, allow_blank=True, write_only=True)
    category = serializers.ChoiceField(
        choices=Participant.CATEGORY_CHOICES, required=False, write_only=True
    )

    class Meta:
        model = Registration
        fields = [
            "event",
            "category",
            "registration_type",
            "participation_type",
            "institution_name",
            "team_name",
            "leader_name",
            "leader_email",
            "leader_whatsapp",
            "alternative_contact",
            "team_size",
            "team_members",
            "participants_data",
            "class_course_dept",
            "semester",
            "payment_screenshot",
            "payment_reference",
            "transaction_id",
            "accepted_rules",
        ]

    def validate(self, attrs):
        event = attrs.get("event")
        is_spot = bool(self.context.get("is_spot"))
        if not event or not event.is_visible:
            raise serializers.ValidationError({"event": "Selected event is not active."})
        if event.is_spot_registration_only and not is_spot:
            raise serializers.ValidationError(
                {
                    "event": event.no_registration_message
                    or "Online registration is not required for this event. Please register on the spot at the venue."
                }
            )
        if not event.is_registration_open and not (is_spot and event.is_spot_registration_only):
            raise serializers.ValidationError({"event": "Registration is closed for this event."})

        # Normalize registration_type (accepts INDIVIDUAL/TEAM or legacy SOLO/TEAM)
        raw_type = (
            attrs.get("registration_type")
            or attrs.pop("participation_type", None)
            or Registration.TYPE_INDIVIDUAL
        ).upper()
        if raw_type == "SOLO":
            raw_type = Registration.TYPE_INDIVIDUAL
        attrs["registration_type"] = raw_type

        # Normalize payment_reference / transaction_id
        tx_id = attrs.pop("transaction_id", None)
        if tx_id and not attrs.get("payment_reference"):
            attrs["payment_reference"] = tx_id

        # Normalize team_members / participants_data
        if "participants_data" in attrs:
            p_data = attrs.pop("participants_data")
            if not attrs.get("team_members"):
                attrs["team_members"] = p_data

        # Validate event participation_type
        if event.participation_type == Event.PARTICIPATION_INDIVIDUAL and raw_type != Registration.TYPE_INDIVIDUAL:
            raise serializers.ValidationError({"registration_type": "This event only allows individual registrations."})
        if event.participation_type == Event.PARTICIPATION_TEAM and raw_type != Registration.TYPE_TEAM:
            raise serializers.ValidationError({"registration_type": "This event only allows team registrations."})

        if not attrs.get("accepted_rules"):
            raise serializers.ValidationError({"accepted_rules": "You must accept the event rules to register."})

        # Validate team size
        team_size = int(attrs.get("team_size") or 1)
        if raw_type == Registration.TYPE_INDIVIDUAL:
            team_size = 1
            attrs["team_size"] = 1
        else:
            if team_size < event.min_team_size or team_size > event.max_team_size:
                raise serializers.ValidationError(
                    {"team_size": f"Team size must be between {event.min_team_size} and {event.max_team_size}."}
                )

        # Day 1 events are free: strip payment requirements/fields cleanly
        if event.day == Event.DAY_ONE:
            attrs["payment_reference"] = ""
            attrs["payment_screenshot"] = None

        # Duplicate prevention, School/College strict eligibility, & profile completeness
        request = self.context.get("request")
        participant = self.context.get("participant") or (
            getattr(request.user, "participant_profile", None)
            if request and request.user.is_authenticated
            else None
        )
        audience_mode = event.audience_mode
        submitted_cat = str(attrs.get("category") or "").strip().upper()

        if participant and not is_spot:
            if audience_mode == Participant.CATEGORY_SCHOOL and participant.category != Participant.CATEGORY_SCHOOL:
                raise serializers.ValidationError(
                    {"event": "College students cannot register for School-level events."}
                )
            if audience_mode == Participant.CATEGORY_COLLEGE and participant.category != Participant.CATEGORY_COLLEGE:
                raise serializers.ValidationError(
                    {"event": "School students cannot register for College-level events."}
                )
            if submitted_cat and submitted_cat != participant.category:
                raise serializers.ValidationError(
                    {"category": "Student category (School / College) must match your registered account."}
                )
            category = participant.category
        else:
            category = (
                submitted_cat
                or (
                    Participant.CATEGORY_SCHOOL
                    if audience_mode == Participant.CATEGORY_SCHOOL
                    else (participant.category if participant else Participant.CATEGORY_COLLEGE)
                )
            )
            if audience_mode == Participant.CATEGORY_SCHOOL and category != Participant.CATEGORY_SCHOOL:
                raise serializers.ValidationError(
                    {"event": "College students cannot register for School-level events."}
                )
            if audience_mode == Participant.CATEGORY_COLLEGE and category != Participant.CATEGORY_COLLEGE:
                raise serializers.ValidationError(
                    {"event": "School students cannot register for College-level events."}
                )

        leader_name = str(attrs.get("leader_name") or (participant.full_name if participant else "")).strip()
        if (
            participant
            and not is_spot
            and participant.full_name
            and leader_name
            and leader_name.lower() != participant.full_name.strip().lower()
        ):
            raise serializers.ValidationError(
                {"leader_name": "Registration name must match your registered account name."}
            )
        leader_whatsapp = str(attrs.get("leader_whatsapp") or (participant.whatsapp_number if participant else "")).strip()
        institution_name = str(attrs.get("institution_name") or (participant.institution_name if participant else "")).strip()
        class_course_dept = str(attrs.get("class_course_dept") or (participant.class_course_dept if participant else "")).strip()
        semester = str(attrs.get("semester") or (participant.semester if participant else "")).strip()
        if category == Participant.CATEGORY_SCHOOL:
            semester = ""
        attrs["leader_name"] = leader_name
        attrs["leader_whatsapp"] = leader_whatsapp
        attrs["institution_name"] = institution_name
        attrs["class_course_dept"] = class_course_dept
        attrs["semester"] = semester
        attrs["category"] = category

        if not is_spot:
            if not leader_name:
                raise serializers.ValidationError({"leader_name": "Full name is required."})
            wa_digits = "".join(ch for ch in leader_whatsapp if ch.isdigit())
            if len(wa_digits) < 10 or len(wa_digits) > 15:
                raise serializers.ValidationError({"leader_whatsapp": "Valid 10-15 digit WhatsApp number is required."})
            if not institution_name:
                inst_label = "School name" if category == Participant.CATEGORY_SCHOOL else "College name"
                raise serializers.ValidationError({"institution_name": f"{inst_label} is required."})

        leader_email = _normalize_email(attrs.get("leader_email") or (participant.email if participant else ""))
        attrs["leader_email"] = leader_email

        if participant and Registration.objects.filter(
            event=event, participant=participant, is_deleted=False
        ).exists():
            raise serializers.ValidationError("You are already registered for this event.")

        if leader_email and Registration.objects.filter(
            event=event, leader_email__iexact=leader_email, is_deleted=False
        ).exists():
            raise serializers.ValidationError("A registration with this email already exists for this event.")

        return attrs


class DashboardRegistrationSerializer(RegistrationTicketSerializer):
    class Meta(RegistrationTicketSerializer.Meta):
        fields = RegistrationTicketSerializer.Meta.fields + [
            "deleted_at",
            "deletion_reason",
        ]


class GalleryImageSerializer(serializers.ModelSerializer):
    image_url = serializers.SerializerMethodField()
    is_active = serializers.BooleanField(source="is_visible", read_only=True)
    event_name = serializers.SerializerMethodField()

    class Meta:
        model = GalleryImage
        fields = [
            "id",
            "title",
            "caption",
            "description",
            "day",
            "gallery_type",
            "event",
            "event_name",
            "category",
            "image",
            "image_url",
            "display_order",
            "is_visible",
            "is_active",
            "created_at",
        ]

    def get_image_url(self, obj):
        if not obj.image:
            return None
        request = self.context.get("request")
        return request.build_absolute_uri(obj.image.url) if request else obj.image.url

    def get_event_name(self, obj):
        if not obj.event:
            return None
        return obj.event.title or obj.event.event_name


class SponsorSerializer(serializers.ModelSerializer):
    logo_url = serializers.SerializerMethodField()
    is_active = serializers.BooleanField(source="is_visible", read_only=True)

    class Meta:
        model = Sponsor
        fields = [
            "id",
            "name",
            "tier",
            "tier_label",
            "logo",
            "logo_url",
            "website_url",
            "description",
            "display_order",
            "is_visible",
            "is_active",
            "created_at",
        ]

    def get_logo_url(self, obj):
        if not obj.logo:
            return None
        request = self.context.get("request")
        return request.build_absolute_uri(obj.logo.url) if request else obj.logo.url


class SiteConfigurationSerializer(serializers.ModelSerializer):
    default_payment_qr_url = serializers.SerializerMethodField()

    class Meta:
        model = SiteConfiguration
        fields = [
            "id",
            "fest_name",
            "timezone_name",
            "fest_start_at",
            "fest_end_at",
            "day1_date",
            "day2_date",
            "is_site_visible",
            "is_events_visible",
            "is_gallery_visible",
            "is_sponsors_visible",
            "is_registration_open",
            "day1_leaderboard_published",
            "day2_leaderboard_published",
            "day1_gallery_mode",
            "day2_gallery_mode",
            "schedule_mode",
            "post_event_gallery_visible",
            "post_event_schedule_visible",
            "coming_soon_message",
            "default_payment_qr_image",
            "default_payment_qr_url",
            "default_upi_id",
            "default_upi_name",
            "updated_at",
        ]

    def get_default_payment_qr_url(self, obj):
        if not obj.default_payment_qr_image:
            return "/images/fest/payment-qr.png"
        request = self.context.get("request")
        return (
            request.build_absolute_uri(obj.default_payment_qr_image.url)
            if request
            else obj.default_payment_qr_image.url
        )


class TeamStandingSerializer(serializers.ModelSerializer):
    logo_url = serializers.SerializerMethodField()
    event_name = serializers.SerializerMethodField()

    class Meta:
        model = TeamStanding
        fields = [
            "id",
            "day",
            "team_name",
            "logo",
            "logo_url",
            "wins",
            "points",
            "matches_played",
            "event",
            "event_name",
            "is_published",
            "created_at",
            "updated_at",
        ]

    def get_logo_url(self, obj):
        if not obj.logo:
            return None
        request = self.context.get("request")
        return request.build_absolute_uri(obj.logo.url) if request else obj.logo.url

    def get_event_name(self, obj):
        if not obj.event:
            return None
        return obj.event.title or obj.event.event_name


class TeamMatchSerializer(serializers.ModelSerializer):
    team_a_logo_url = serializers.SerializerMethodField()
    team_b_logo_url = serializers.SerializerMethodField()
    event_name = serializers.SerializerMethodField()

    class Meta:
        model = TeamMatch
        fields = [
            "id",
            "day",
            "event",
            "event_name",
            "competition_name",
            "match_label",
            "team_a_name",
            "team_a_logo",
            "team_a_logo_url",
            "team_a_score",
            "team_b_name",
            "team_b_logo",
            "team_b_logo_url",
            "team_b_score",
            "status",
            "match_time",
            "is_published",
            "display_order",
            "updated_at",
        ]

    def get_team_a_logo_url(self, obj):
        if not obj.team_a_logo:
            return None
        request = self.context.get("request")
        return request.build_absolute_uri(obj.team_a_logo.url) if request else obj.team_a_logo.url

    def get_team_b_logo_url(self, obj):
        if not obj.team_b_logo:
            return None
        request = self.context.get("request")
        return request.build_absolute_uri(obj.team_b_logo.url) if request else obj.team_b_logo.url

    def get_event_name(self, obj):
        if not obj.event:
            return None
        return obj.event.title or obj.event.event_name


class IndividualWinnerSerializer(serializers.ModelSerializer):
    photo_url = serializers.SerializerMethodField()
    event_name = serializers.SerializerMethodField()
    event_category = serializers.SerializerMethodField()
    position_label = serializers.CharField(source="get_position_display", read_only=True)
    remove_photo = serializers.BooleanField(write_only=True, required=False, default=False)

    class Meta:
        model = IndividualWinner
        fields = [
            "id",
            "event",
            "event_name",
            "event_category",
            "day",
            "position",
            "position_label",
            "participant",
            "participant_name",
            "institution_name",
            "photo",
            "photo_url",
            "remove_photo",
            "is_published",
            "created_at",
            "updated_at",
        ]

    def get_photo_url(self, obj):
        if not obj.photo:
            return None
        request = self.context.get("request")
        return request.build_absolute_uri(obj.photo.url) if request else obj.photo.url

    def get_event_name(self, obj):
        return obj.event.title or obj.event.event_name

    def get_event_category(self, obj):
        return obj.event.get_category_display()

    def validate(self, attrs):
        event = attrs.get("event") or (self.instance.event if self.instance else None)
        position = attrs.get("position") or (self.instance.position if self.instance else None)
        if event and position:
            qs = IndividualWinner.objects.filter(event=event, position=position)
            if self.instance:
                qs = qs.exclude(pk=self.instance.pk)
            if qs.exists():
                raise serializers.ValidationError(
                    {"position": f"A winner for position {position} already exists for this event."}
                )
        return attrs

    def update(self, instance, validated_data):
        remove_photo = validated_data.pop("remove_photo", False)
        if remove_photo and instance.photo:
            instance.photo.delete(save=False)
            instance.photo = None
        return super().update(instance, validated_data)


class ContactMessageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ContactMessage
        fields = ["id", "name", "email", "message", "created_at"]
        read_only_fields = ["id", "created_at"]
