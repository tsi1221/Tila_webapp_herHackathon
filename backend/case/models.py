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
    next_follow_up = models.DateField(null=True, blank=True)
    delay_reason = models.CharField(max_length=500, blank=True)
    notes = models.JSONField(default=list, blank=True)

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
    
    

from django.conf import settings
from django.db import models


class CaseActionPlan(models.Model):
    case = models.OneToOneField(
        "case.Case",
        on_delete=models.PROTECT,
        related_name="action_plan",
    )

    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        related_name="created_action_plans",
    )

    survivor_agreed = models.BooleanField(default=False)

    notes = models.TextField(blank=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"Action plan for {self.case.reference}"


class ActionPlanItem(models.Model):
    class Status(models.TextChoices):
        PLANNED = "PLANNED", "Planned"
        IN_PROGRESS = "IN_PROGRESS", "In Progress"
        COMPLETED = "COMPLETED", "Completed"
        UNAVAILABLE = "UNAVAILABLE", "Service Unavailable"
        CANCELLED = "CANCELLED", "Cancelled"

    action_plan = models.ForeignKey(
        CaseActionPlan,
        on_delete=models.CASCADE,
        related_name="items",
    )

    service = models.ForeignKey(
        "providers.Service",
        on_delete=models.PROTECT,
        related_name="action_plan_items",
    )

    organization = models.ForeignKey(
        "providers.Organization",
        on_delete=models.PROTECT,
        related_name="assigned_plan_items",
    )

    description = models.TextField(
        help_text="Describe the agreed action for this need."
    )

    priority = models.PositiveSmallIntegerField(
        default=2,
        help_text="1 = High, 2 = Medium, 3 = Low",
    )

    due_date = models.DateField(null=True, blank=True)

    status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.PLANNED,
    )

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["priority", "created_at"]

    def __str__(self):
        return f"{self.service.name} - {self.organization.name}"
