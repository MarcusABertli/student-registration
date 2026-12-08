# Generated manually for dynamic event registration support

import django.db.models.deletion
import django.utils.timezone
from django.db import migrations, models
from django.utils.text import slugify


def populate_event_defaults(apps, schema_editor):
    Event = apps.get_model("fest", "Event")
    Registration = apps.get_model("fest", "Registration")

    used_slugs = set()
    for ev in Event.objects.all().order_by("id"):
        if not ev.title:
            ev.title = ev.event_name
        if ev.date and not ev.event_date:
            ev.event_date = ev.date
        base = slugify(ev.title or ev.event_name) or f"event-{ev.id}"
        candidate = base[:150]
        counter = 1
        while candidate in used_slugs:
            suffix = f"-d{ev.day}" if counter == 1 else f"-{counter}"
            candidate = f"{base[:150 - len(suffix)]}{suffix}"
            counter += 1
        used_slugs.add(candidate)
        ev.slug = candidate
        ev.save(update_fields=["title", "event_date", "slug"])

    for reg in Registration.objects.all():
        updated = []
        if not reg.leader_name and reg.full_name:
            reg.leader_name = reg.full_name
            updated.append("leader_name")
        if not reg.leader_email and reg.email:
            reg.leader_email = reg.email.strip().lower()
            updated.append("leader_email")
        if not reg.institution_name and reg.department:
            reg.institution_name = reg.department
            updated.append("institution_name")
        if reg.registration_date:
            reg.created_at = reg.registration_date
            updated.append("created_at")
        if updated:
            reg.save(update_fields=updated)


class Migration(migrations.Migration):

    dependencies = [
        ("fest", "0004_event_date_display_event_eligibility_and_more"),
    ]

    operations = [
        migrations.AddField(
            model_name="event",
            name="event_date",
            field=models.DateField(blank=True, null=True),
        ),
        migrations.AddField(
            model_name="event",
            name="form_config",
            field=models.JSONField(blank=True, default=dict),
        ),
        migrations.AddField(
            model_name="event",
            name="is_fixed_team_size",
            field=models.BooleanField(default=False),
        ),
        migrations.AddField(
            model_name="event",
            name="max_team_size",
            field=models.PositiveIntegerField(default=1),
        ),
        migrations.AddField(
            model_name="event",
            name="min_team_size",
            field=models.PositiveIntegerField(default=1),
        ),
        migrations.AddField(
            model_name="event",
            name="no_registration_message",
            field=models.TextField(blank=True, default=""),
        ),
        migrations.AddField(
            model_name="event",
            name="payment_qr_image",
            field=models.ImageField(blank=True, null=True, upload_to="payment_qr/"),
        ),
        migrations.AddField(
            model_name="event",
            name="registration_mode",
            field=models.CharField(
                choices=[
                    ("NONE", "No Direct Registration"),
                    ("SOLO", "Solo"),
                    ("TEAM", "Team"),
                    ("DUAL", "Dual (Solo / Group)"),
                ],
                default="SOLO",
                max_length=16,
            ),
        ),
        migrations.AddField(
            model_name="event",
            name="slug",
            field=models.SlugField(blank=True, default="", max_length=160),
        ),
        migrations.AddField(
            model_name="event",
            name="title",
            field=models.CharField(blank=True, default="", max_length=200),
        ),
        migrations.AlterField(
            model_name="event",
            name="audience",
            field=models.CharField(
                blank=True,
                default="",
                help_text="Target audience level (e.g. SCHOOL / COLLEGE).",
                max_length=120,
            ),
        ),
        migrations.AddField(
            model_name="registration",
            name="accepted_rules",
            field=models.BooleanField(default=False),
        ),
        migrations.AddField(
            model_name="registration",
            name="alternative_contact",
            field=models.CharField(blank=True, default="", max_length=32),
        ),
        migrations.AddField(
            model_name="registration",
            name="class_course_dept",
            field=models.CharField(blank=True, default="", max_length=150),
        ),
        migrations.AddField(
            model_name="registration",
            name="created_at",
            field=models.DateTimeField(auto_now_add=True, default=django.utils.timezone.now),
            preserve_default=False,
        ),
        migrations.AddField(
            model_name="registration",
            name="institution_name",
            field=models.CharField(blank=True, default="", max_length=200),
        ),
        migrations.AddField(
            model_name="registration",
            name="leader_email",
            field=models.EmailField(blank=True, default="", max_length=254),
        ),
        migrations.AddField(
            model_name="registration",
            name="leader_name",
            field=models.CharField(blank=True, default="", max_length=150),
        ),
        migrations.AddField(
            model_name="registration",
            name="leader_whatsapp",
            field=models.CharField(blank=True, default="", max_length=32),
        ),
        migrations.AddField(
            model_name="registration",
            name="participants_data",
            field=models.JSONField(blank=True, default=list),
        ),
        migrations.AddField(
            model_name="registration",
            name="participation_type",
            field=models.CharField(
                choices=[("SOLO", "Solo"), ("GROUP", "Group")],
                default="SOLO",
                max_length=16,
            ),
        ),
        migrations.AddField(
            model_name="registration",
            name="payment_screenshot",
            field=models.FileField(blank=True, null=True, upload_to="payment_screenshots/"),
        ),
        migrations.AddField(
            model_name="registration",
            name="semester",
            field=models.CharField(blank=True, default="", max_length=60),
        ),
        migrations.AddField(
            model_name="registration",
            name="team_name",
            field=models.CharField(blank=True, default="", max_length=150),
        ),
        migrations.AddField(
            model_name="registration",
            name="team_size",
            field=models.PositiveIntegerField(default=1),
        ),
        migrations.AddField(
            model_name="registration",
            name="transaction_id",
            field=models.CharField(blank=True, default="", max_length=120),
        ),
        migrations.RunPython(populate_event_defaults, migrations.RunPython.noop),
        migrations.AlterField(
            model_name="event",
            name="slug",
            field=models.SlugField(blank=True, max_length=160, unique=True),
        ),
        migrations.CreateModel(
            name="RegistrationIDCard",
            fields=[
                (
                    "id",
                    models.BigAutoField(
                        auto_created=True,
                        primary_key=True,
                        serialize=False,
                        verbose_name="ID",
                    ),
                ),
                ("file", models.FileField(upload_to="id_cards/")),
                ("uploaded_at", models.DateTimeField(auto_now_add=True)),
                (
                    "registration",
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.CASCADE,
                        related_name="id_cards",
                        to="fest.registration",
                    ),
                ),
            ],
        ),
    ]
