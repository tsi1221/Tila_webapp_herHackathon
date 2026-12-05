import django.db.models.deletion
from django.conf import settings
from django.db import migrations, models


class Migration(migrations.Migration):
    dependencies = [
        ("case", "0001_initial"),
        ("providers", "0001_initial"),
        migrations.swappable_dependency(settings.AUTH_USER_MODEL),
    ]
    operations = [
        migrations.CreateModel(
            name="CaseActionPlan",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("survivor_agreed", models.BooleanField(default=False)),
                ("notes", models.TextField(blank=True)),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                ("updated_at", models.DateTimeField(auto_now=True)),
                ("case", models.OneToOneField(on_delete=django.db.models.deletion.PROTECT, related_name="action_plan", to="case.case")),
                ("created_by", models.ForeignKey(on_delete=django.db.models.deletion.PROTECT, related_name="created_action_plans", to=settings.AUTH_USER_MODEL)),
            ],
        ),
        migrations.CreateModel(
            name="ActionPlanItem",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("description", models.TextField(help_text="Describe the agreed action for this need.")),
                ("priority", models.PositiveSmallIntegerField(default=2, help_text="1 = High, 2 = Medium, 3 = Low")),
                ("due_date", models.DateField(blank=True, null=True)),
                ("status", models.CharField(choices=[("PLANNED", "Planned"), ("IN_PROGRESS", "In Progress"), ("COMPLETED", "Completed"), ("UNAVAILABLE", "Service Unavailable"), ("CANCELLED", "Cancelled")], default="PLANNED", max_length=20)),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                ("updated_at", models.DateTimeField(auto_now=True)),
                ("action_plan", models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name="items", to="case.caseactionplan")),
                ("organization", models.ForeignKey(on_delete=django.db.models.deletion.PROTECT, related_name="assigned_plan_items", to="providers.organization")),
                ("service", models.ForeignKey(on_delete=django.db.models.deletion.PROTECT, related_name="action_plan_items", to="providers.service")),
            ],
            options={"ordering": ["priority", "created_at"]},
        ),
    ]
