from django.contrib import admin

from .models import Event, Registration


@admin.register(Event)
class EventAdmin(admin.ModelAdmin):
    list_display = (
        "event_name",
        "program_group",
        "category",
        "day",
        "prize_pool",
        "audience",
        "is_registration_open",
    )
    list_filter = ("day", "program_group", "category", "is_registration_open")
    search_fields = ("event_name", "description", "audience", "games", "venue")


@admin.register(Registration)
class RegistrationAdmin(admin.ModelAdmin):
    list_display = ("ticket_id", "full_name", "department", "email", "event", "registration_status", "registration_date")
    list_filter = ("registration_status", "event__day", "event")
    search_fields = ("ticket_id", "full_name", "email", "department")
    readonly_fields = ("ticket_id", "registration_date")
