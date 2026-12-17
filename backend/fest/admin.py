from django import forms
from django.contrib import admin
from django.contrib.auth import get_user_model
from django.db.models import Count, Q
from django.utils.html import format_html

from .models import (
    ContactMessage,
    Event,
    GalleryImage,
    IndividualWinner,
    Participant,
    Registration,
    SiteConfiguration,
    Sponsor,
    Staff,
    TeamMatch,
    TeamStanding,
)


class MultipleFileInput(forms.ClearableFileInput):
    allow_multiple_selected = True


class MultipleImageField(forms.ImageField):
    def __init__(self, *args, **kwargs):
        kwargs.setdefault("widget", MultipleFileInput())
        super().__init__(*args, **kwargs)

    def clean(self, data, initial=None):
        single_file_clean = super().clean
        if isinstance(data, (list, tuple)):
            return [single_file_clean(d, initial) for d in data]
        return [single_file_clean(data, initial)] if data else []


class GalleryImageAdminForm(forms.ModelForm):
    extra_images = MultipleImageField(
        required=False,
        label="Additional Images (Bulk Upload)",
        help_text="Select multiple photographs here to upload them together with the same Day, Category, and Event.",
    )

    class Meta:
        model = GalleryImage
        fields = "__all__"


class ParticipantRegistrationInline(admin.TabularInline):
    model = Registration
    extra = 0
    can_delete = False
    fields = (
        "ticket_id",
        "event",
        "registration_type",
        "payment_status",
        "registration_status",
        "attendance_status",
        "checked_in_at",
    )
    readonly_fields = fields
    show_change_link = True


class IndividualWinnerInline(admin.TabularInline):
    model = IndividualWinner
    extra = 0
    max_num = 3
    fields = (
        "day",
        "position",
        "participant_name",
        "institution_name",
        "photo",
        "photo_preview",
        "is_published",
    )
    readonly_fields = ("photo_preview",)

    @admin.display(description="Preview")
    def photo_preview(self, obj):
        if obj.photo:
            return format_html(
                '<img src="{}" style="height:40px;width:40px;object-fit:cover;border-radius:6px;" />',
                obj.photo.url,
            )
        return "—"


@admin.register(Participant)
class ParticipantAdmin(admin.ModelAdmin):
    list_display = (
        "full_name",
        "email",
        "whatsapp_number",
        "category",
        "institution_name",
        "registration_count",
    )
    list_filter = ("category", "email_verified")
    search_fields = ("full_name", "email", "whatsapp_number", "institution_name", "school_name", "college_name")
    readonly_fields = ("created_at", "updated_at")
    inlines = [ParticipantRegistrationInline]

    def get_queryset(self, request):
        return super().get_queryset(request).annotate(
            _reg_count=Count("registrations", filter=Q(registrations__is_deleted=False))
        )

    @admin.display(description="Registrations", ordering="_reg_count")
    def registration_count(self, obj):
        return obj._reg_count


@admin.register(Event)
class EventAdmin(admin.ModelAdmin):
    list_display = (
        "event_name",
        "category",
        "day",
        "participation_type",
        "registration_fee",
        "is_visible",
        "is_registration_open",
        "is_spot_registration_only",
        "total_registrations",
        "individual_registrations",
        "team_registrations",
        "present_count",
    )
    list_filter = ("day", "category", "participation_type", "is_visible", "is_registration_open", "is_spot_registration_only")
    search_fields = ("event_name", "title", "venue", "committee_name")
    exclude = ("slug",)
    ordering = ("display_order", "day", "id")
    inlines = [IndividualWinnerInline]

    def get_queryset(self, request):
        return super().get_queryset(request).annotate(
            _total_regs=Count("registrations", filter=Q(registrations__is_deleted=False)),
            _indiv_regs=Count(
                "registrations",
                filter=Q(registrations__is_deleted=False, registrations__registration_type=Registration.TYPE_INDIVIDUAL),
            ),
            _team_regs=Count(
                "registrations",
                filter=Q(registrations__is_deleted=False, registrations__registration_type=Registration.TYPE_TEAM),
            ),
            _present=Count(
                "registrations",
                filter=Q(registrations__is_deleted=False, registrations__attendance_status=Registration.ATTENDANCE_PRESENT),
            ),
        )

    @admin.display(description="Total Regs", ordering="_total_regs")
    def total_registrations(self, obj):
        return obj._total_regs

    @admin.display(description="Individual", ordering="_indiv_regs")
    def individual_registrations(self, obj):
        return obj._indiv_regs

    @admin.display(description="Team", ordering="_team_regs")
    def team_registrations(self, obj):
        return obj._team_regs

    @admin.display(description="Present", ordering="_present")
    def present_count(self, obj):
        return obj._present


@admin.register(Registration)
class RegistrationAdmin(admin.ModelAdmin):
    list_display = (
        "ticket_id",
        "participant_or_team",
        "event",
        "registration_type",
        "registration_source",
        "payment_status",
        "registration_status",
        "attendance_status",
    )
    list_filter = (
        "event",
        "registration_type",
        "registration_source",
        "payment_status",
        "registration_status",
        "attendance_status",
    )
    search_fields = (
        "ticket_id",
        "team_name",
        "leader_name",
        "leader_email",
        "leader_whatsapp",
        "payment_reference",
    )
    readonly_fields = ("ticket_id", "qr_token", "registration_date", "created_at")
    exclude = (
        "participant",
        "checked_in_at",
        "checked_in_by",
        "registered_by_staff",
        "is_deleted",
        "deleted_at",
        "deleted_by",
        "deletion_reason",
    )

    @admin.display(description="Participant / Team")
    def participant_or_team(self, obj):
        if obj.registration_type == Registration.TYPE_TEAM and obj.team_name:
            return f"{obj.team_name} ({obj.leader_name})"
        return obj.leader_name or (obj.participant.full_name if obj.participant else "-")


@admin.register(Staff)
class StaffAdmin(admin.ModelAdmin):
    class StaffAdminForm(forms.ModelForm):
        login_username = forms.CharField(
            required=False,
            label="Login Username",
            help_text="Username used by the teacher / coordinator to sign in (no '@' emails).",
        )
        login_password = forms.CharField(
            required=False,
            label="Dashboard Password",
            widget=forms.PasswordInput(render_value=False),
            help_text="Set a new password (or leave blank when editing to keep the current password).",
        )

        class Meta:
            model = Staff
            exclude = (
                "user",
                "full_name",
                "role",
            )

        def __init__(self, *args, **kwargs):
            super().__init__(*args, **kwargs)
            if self.instance and self.instance.pk and self.instance.user_id:
                self.fields["login_username"].initial = self.instance.user.username

        def clean(self):
            cleaned = super().clean()
            user = self.instance.user if self.instance and self.instance.pk else None
            username = (cleaned.get("login_username") or "").strip()
            password = cleaned.get("login_password") or ""

            if "@" in username:
                raise forms.ValidationError(
                    {"login_username": "Enter a coordinator username (do not use an email address)."}
                )

            if not user:
                if not username:
                    raise forms.ValidationError(
                        {"login_username": "Enter a Login Username (teachers must sign in with username, not email)."}
                    )
                if not password:
                    raise forms.ValidationError(
                        {"login_password": "Enter a Dashboard Password for the new staff account."}
                    )
                User = get_user_model()
                if User.objects.filter(username=username).exists():
                    raise forms.ValidationError(
                        {"login_username": f"A user with username '{username}' already exists."}
                    )
            elif username and user.username != username:
                User = get_user_model()
                if User.objects.filter(username=username).exclude(pk=user.pk).exists():
                    raise forms.ValidationError(
                        {"login_username": f"A user with username '{username}' already exists."}
                    )
            return cleaned

    form = StaffAdminForm
    list_display = (
        "username_display",
        "is_active",
        "assigned_events_list",
    )
    list_filter = ("is_active",)
    search_fields = ("user__username", "full_name")
    filter_horizontal = ("assigned_events",)

    @admin.display(description="Username")
    def username_display(self, obj):
        return obj.user.username if obj.user_id else "—"

    @admin.display(description="Assigned Events")
    def assigned_events_list(self, obj):
        events = list(obj.assigned_events.values_list("event_name", flat=True)[:5])
        return ", ".join(events) if events else "—"

    def save_model(self, request, obj, form, change):
        User = get_user_model()
        username = (form.cleaned_data.get("login_username") or "").strip()
        password = form.cleaned_data.get("login_password") or ""

        if not obj.user_id:
            if not change:
                obj.role = Staff.ROLE_COORDINATOR
            user = User.objects.create_user(
                username=username,
                email="",
                password=password,
                first_name=(obj.full_name or username)[:150],
                is_staff=True,
                is_active=obj.is_active,
            )
            obj.user = user
        else:
            user = obj.user
            updated = []
            if username and user.username != username and not User.objects.filter(username=username).exclude(pk=user.pk).exists():
                user.username = username
                updated.append("username")
            if user.is_active != obj.is_active:
                user.is_active = obj.is_active
                updated.append("is_active")
            if password:
                user.set_password(password)
                updated.append("password")
            if updated:
                user.save(update_fields=updated)

        super().save_model(request, obj, form, change)


@admin.register(GalleryImage)
class GalleryImageAdmin(admin.ModelAdmin):
    form = GalleryImageAdminForm
    list_display = (
        "image_preview",
        "title",
        "day",
        "gallery_type",
        "category",
        "event",
        "display_order",
        "is_visible",
        "created_at",
    )
    list_editable = ("day", "gallery_type", "category", "display_order", "is_visible")
    list_filter = ("day", "gallery_type", "category", "is_visible", "event")
    search_fields = ("title", "caption", "description", "category", "event__event_name")
    readonly_fields = ("image_preview", "created_at")
    ordering = ("day", "display_order", "-created_at")
    actions = ["publish_photos", "unpublish_photos"]

    @admin.display(description="Preview")
    def image_preview(self, obj):
        if obj.image:
            return format_html(
                '<img src="{}" style="height:48px;width:64px;object-fit:cover;border-radius:6px;" />',
                obj.image.url,
            )
        return "—"

    @admin.action(description="Publish selected gallery photos")
    def publish_photos(self, request, queryset):
        queryset.update(is_visible=True)

    @admin.action(description="Unpublish selected gallery photos")
    def unpublish_photos(self, request, queryset):
        queryset.update(is_visible=False)

    def save_model(self, request, obj, form, change):
        if not obj.uploaded_by_id:
            obj.uploaded_by = request.user
        super().save_model(request, obj, form, change)
        extra_files = form.cleaned_data.get("extra_images") or []
        for idx, img_file in enumerate(extra_files, start=1):
            GalleryImage.objects.create(
                title=f"{obj.title} ({idx})" if obj.title else img_file.name,
                caption=obj.caption,
                description=obj.description,
                day=obj.day,
                gallery_type=obj.gallery_type,
                event=obj.event,
                category=obj.category,
                image=img_file,
                display_order=obj.display_order + idx,
                is_visible=obj.is_visible,
                uploaded_by=request.user,
            )


@admin.register(Sponsor)
class SponsorAdmin(admin.ModelAdmin):
    list_display = ("name", "tier", "display_order", "is_visible", "website_url")
    list_filter = ("tier", "is_visible")
    search_fields = ("name", "tier_label", "description")
    ordering = ("display_order", "name")


@admin.register(SiteConfiguration)
class SiteConfigurationAdmin(admin.ModelAdmin):
    list_display = (
        "fest_name",
        "day1_gallery_mode",
        "day2_gallery_mode",
        "schedule_mode",
        "day1_leaderboard_published",
        "day2_leaderboard_published",
        "is_gallery_visible",
        "is_registration_open",
        "updated_at",
    )
    list_editable = (
        "day1_gallery_mode",
        "day2_gallery_mode",
        "schedule_mode",
        "day1_leaderboard_published",
        "day2_leaderboard_published",
    )
    readonly_fields = ("updated_at",)


class TeamStandingAdmin(admin.ModelAdmin):
    list_display = (
        "logo_preview",
        "team_name",
        "day",
        "wins",
        "points",
        "matches_played",
        "is_published",
        "updated_at",
    )
    list_editable = ("wins", "points", "matches_played", "is_published")
    list_filter = ("day", "is_published")
    search_fields = ("team_name",)
    readonly_fields = ("logo_preview", "created_at", "updated_at")
    ordering = ("day", "-points", "-wins", "team_name")
    actions = ["publish_standings", "unpublish_standings"]

    @admin.display(description="Logo")
    def logo_preview(self, obj):
        if obj.logo:
            return format_html(
                '<img src="{}" style="height:36px;width:36px;object-fit:cover;border-radius:6px;" />',
                obj.logo.url,
            )
        return "—"

    @admin.action(description="Publish selected team standings")
    def publish_standings(self, request, queryset):
        queryset.update(is_published=True)

    @admin.action(description="Unpublish selected team standings")
    def unpublish_standings(self, request, queryset):
        queryset.update(is_published=False)


class TeamMatchAdmin(admin.ModelAdmin):
    list_display = (
        "day",
        "competition_name",
        "match_label",
        "team_a_name",
        "team_a_score",
        "team_b_score",
        "team_b_name",
        "status",
        "match_time",
        "is_published",
    )
    list_editable = (
        "team_a_score",
        "team_b_score",
        "status",
        "match_time",
        "is_published",
    )
    list_filter = ("day", "status", "is_published", "event")
    search_fields = ("team_a_name", "team_b_name", "competition_name", "match_label")
    ordering = ("day", "display_order", "-updated_at")


class IndividualWinnerAdmin(admin.ModelAdmin):
    list_display = (
        "photo_preview",
        "event",
        "day",
        "position",
        "participant_name",
        "institution_name",
        "is_published",
        "updated_at",
    )
    list_editable = ("is_published",)
    list_filter = ("day", "position", "is_published", "event__category")
    search_fields = ("participant_name", "institution_name", "event__event_name", "event__title")
    readonly_fields = ("photo_preview", "created_at", "updated_at")
    ordering = ("day", "event__event_name", "position")
    actions = ["publish_winners", "unpublish_winners"]

    @admin.display(description="Photo")
    def photo_preview(self, obj):
        if obj.photo:
            return format_html(
                '<img src="{}" style="height:44px;width:44px;object-fit:cover;border-radius:50%;" />',
                obj.photo.url,
            )
        return "—"

    @admin.action(description="Publish selected winners")
    def publish_winners(self, request, queryset):
        queryset.update(is_published=True)

    @admin.action(description="Unpublish selected winners")
    def unpublish_winners(self, request, queryset):
        queryset.update(is_published=False)


@admin.register(ContactMessage)
class ContactMessageAdmin(admin.ModelAdmin):
    list_display = ("name", "email", "is_resolved", "created_at")
    list_editable = ("is_resolved",)
    list_filter = ("is_resolved", "created_at")
    search_fields = ("name", "email", "message")
    readonly_fields = ("created_at",)
