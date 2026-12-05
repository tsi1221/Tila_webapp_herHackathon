import uuid

from django.db import models


class Report(models.Model):
    class ReporterRelationship(models.TextChoices):
        SELF = "SELF", "I am the survivor"
        SOMEONE_ELSE = "SOMEONE_ELSE", "Reporting on behalf of someone"
        PREFER_NOT_TO_SAY = "PREFER_NOT_TO_SAY", "Prefer not to say"

    class IncidentCategory(models.TextChoices):
        PHYSICAL = "PHYSICAL", "Physical violence"
        SEXUAL = "SEXUAL", "Sexual violence"
        EMOTIONAL = "EMOTIONAL", "Emotional or psychological violence"
        ECONOMIC = "ECONOMIC", "Economic violence"
        OTHER = "OTHER", "Other"
        PREFER_NOT_TO_SAY = "PREFER_NOT_TO_SAY", "Prefer not to say"

    class ContactMethod(models.TextChoices):
        PHONE = "PHONE", "Phone call"
        SMS = "SMS", "SMS"
        EMAIL = "EMAIL", "Email"
        IN_PERSON = "IN_PERSON", "In person"

    class Status(models.TextChoices):
        RECEIVED = "RECEIVED", "Received"
        UNDER_REVIEW = "UNDER_REVIEW", "Under review"
        AWAITING_CONTACT = "AWAITING_CONTACT", "Awaiting safe contact"
        REGISTERED = "REGISTERED", "Registered as a case"
        REFERRED = "REFERRED", "Referred elsewhere"
        CLOSED = "CLOSED", "Closed"
        NOT_PROCEEDED = "NOT_PROCEEDED", "Not proceeded"

    reference = models.UUIDField(
        default=uuid.uuid4,
        unique=True,
        editable=False,
        db_index=True,
    )

    is_anonymous = models.BooleanField(default=True)
    reporter_relationship = models.CharField(
        max_length=20,
        choices=ReporterRelationship.choices,
        default=ReporterRelationship.PREFER_NOT_TO_SAY,
    )
    incident_category = models.CharField(
        max_length=30,
        choices=IncidentCategory.choices,
    )
    support_need = models.CharField(max_length=40, blank=True)
    description = models.TextField(blank=True, max_length=4000)
    location_description = models.CharField(max_length=255, blank=True)
    preferred_language = models.CharField(max_length=50, blank=True)

    # Contact details are only accepted when contact_permission is true.
    contact_permission = models.BooleanField(default=False)
    contact_method = models.CharField(
        max_length=20,
        choices=ContactMethod.choices,
        blank=True,
    )
    contact_value = models.CharField(max_length=255, blank=True)
    safe_contact_time = models.CharField(max_length=100, blank=True)
    safe_to_leave_message = models.BooleanField(default=False)

    status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.RECEIVED,
    )
    case = models.OneToOneField(
        "case.Case",
        on_delete=models.PROTECT,
        related_name="source_report",
        null=True,
        blank=True,
    )

    reviewed_by = models.ForeignKey(
        "users.User",
        on_delete=models.PROTECT,
        related_name="reviewed_reports",
        null=True,
        blank=True,
    )

    reviewed_at = models.DateTimeField(null=True, blank=True)

    submitted_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-submitted_at"]
        indexes = [
            models.Index(fields=["status", "submitted_at"]),
        ]

    def __str__(self):
        return f"Report {self.reference}"
