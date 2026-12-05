import django.db.models.deletion
from django.conf import settings
from django.db import migrations, models


class Migration(migrations.Migration):
    initial = True
    dependencies = [("users", "0001_initial")]
    operations = [
        migrations.CreateModel(
            name="Service",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("name", models.CharField(max_length=150, unique=True)),
                ("category", models.CharField(choices=[("MEDICAL", "Medical"), ("LEGAL", "Legal"), ("PSYCHOSOCIAL", "Psychosocial"), ("SHELTER", "Shelter"), ("PROTECTION", "Protection"), ("BASIC_NEEDS", "Basic Needs"), ("ECONOMIC", "Economic Support"), ("OTHER", "Other")], max_length=30)),
                ("description", models.TextField(blank=True)),
                ("is_active", models.BooleanField(default=True)),
            ],
            options={"ordering": ["name"]},
        ),
        migrations.CreateModel(
            name="Organization",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("name", models.CharField(max_length=200)),
                ("organization_type", models.CharField(choices=[("GOVERNMENT", "Government"), ("NGO", "Non-governmental Organization"), ("HEALTH_FACILITY", "Health Facility"), ("LEGAL_AID", "Legal Aid Organization"), ("OTHER", "Other")], max_length=30)),
                ("description", models.TextField(blank=True)),
                ("phone", models.CharField(blank=True, max_length=30)),
                ("email", models.EmailField(blank=True, max_length=254)),
                ("address", models.CharField(blank=True, max_length=255)),
                ("is_active", models.BooleanField(default=True)),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                ("members", models.ManyToManyField(blank=True, related_name="provider_organizations", to=settings.AUTH_USER_MODEL)),
                ("services", models.ManyToManyField(blank=True, related_name="organizations", to="providers.service")),
            ],
            options={"ordering": ["name"]},
        ),
    ]
