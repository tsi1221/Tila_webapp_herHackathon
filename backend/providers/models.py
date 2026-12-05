from django.db import models

# Create your models here.

from django.db import models


class Service(models.Model):
    class Category(models.TextChoices):
        MEDICAL = "MEDICAL", "Medical"
        LEGAL = "LEGAL", "Legal"
        PSYCHOSOCIAL = "PSYCHOSOCIAL", "Psychosocial"
        SHELTER = "SHELTER", "Shelter"
        PROTECTION = "PROTECTION", "Protection"
        BASIC_NEEDS = "BASIC_NEEDS", "Basic Needs"
        ECONOMIC = "ECONOMIC", "Economic Support"
        OTHER = "OTHER", "Other"

    name = models.CharField(max_length=150, unique=True)
    category = models.CharField(
        max_length=30,
        choices=Category.choices,
    )
    description = models.TextField(blank=True)
    is_active = models.BooleanField(default=True)

    class Meta:
        ordering = ["name"]

    def __str__(self):
        return self.name


class Organization(models.Model):
    class OrganizationType(models.TextChoices):
        GOVERNMENT = "GOVERNMENT", "Government"
        NGO = "NGO", "Non-governmental Organization"
        HEALTH_FACILITY = "HEALTH_FACILITY", "Health Facility"
        LEGAL_AID = "LEGAL_AID", "Legal Aid Organization"
        OTHER = "OTHER", "Other"

    name = models.CharField(max_length=200)
    organization_type = models.CharField(
        max_length=30,
        choices=OrganizationType.choices,
    )
    description = models.TextField(blank=True)

    services = models.ManyToManyField(
        Service,
        related_name="organizations",
        blank=True,
    )
    members = models.ManyToManyField(
        "users.User",
        related_name="provider_organizations",
        blank=True,
    )

    phone = models.CharField(max_length=30, blank=True)
    email = models.EmailField(blank=True)
    address = models.CharField(max_length=255, blank=True)

    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["name"]

    def __str__(self):
        return self.name
