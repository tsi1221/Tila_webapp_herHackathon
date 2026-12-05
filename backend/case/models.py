import uuid

from django.conf import settings
from django.db import models


class Case(models.Model):
    class Status(models.TextChoices):
        ACTIVE = "ACTIVE", "Active"
        ON_HOLD = "ON_HOLD", "On hold"
        CLOSED = "CLOSED", "Closed"

    reference = models.UUIDField(
        default=uuid.uuid4,
        unique=True,
        editable=False,
        db_index=True,
    )

    status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.ACTIVE,
    )

    assigned_to = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        related_name="assigned_cases",
    )

    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        related_name="created_cases",
    )

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"Case {self.reference}"


class CaseAssignment(models.Model):
    case = models.ForeignKey(
        Case,
        on_delete=models.PROTECT,
        related_name="assignments",
    )

    assigned_to = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        related_name="case_assignments_received",
    )

    assigned_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        related_name="case_assignments_made",
    )

    reason = models.CharField(max_length=255, blank=True)
    assigned_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-assigned_at"]

    def __str__(self):
        return f"{self.case.reference} → {self.assigned_to.username}"


class CaseConsent(models.Model):
    class Purpose(models.TextChoices):
        CASE_MANAGEMENT = "CASE_MANAGEMENT", "Case management"
        REFERRAL = "REFERRAL", "Referral"
        INFORMATION_SHARING = "INFORMATION_SHARING", "Information sharing"
        FOLLOW_UP = "FOLLOW_UP", "Follow-up contact"

    class Method(models.TextChoices):
        VERBAL = "VERBAL", "Verbal"
        WRITTEN = "WRITTEN", "Written"
        DIGITAL = "DIGITAL", "Digital"

    case = models.ForeignKey(
        Case,
        on_delete=models.PROTECT,
        related_name="consents",
    )

    purpose = models.CharField(
        max_length=30,
        choices=Purpose.choices,
    )

    method = models.CharField(
        max_length=15,
        choices=Method.choices,
    )

    granted = models.BooleanField()

    # Records which information was explained before consent was obtained.
    information_provided = models.JSONField(default=list)

    recorded_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        related_name="recorded_case_consents",
    )

    recorded_at = models.DateTimeField(auto_now_add=True)
    notes = models.CharField(max_length=500, blank=True)

    class Meta:
        ordering = ["-recorded_at"]

    def __str__(self):
        return f"{self.purpose} - {self.case.reference}"