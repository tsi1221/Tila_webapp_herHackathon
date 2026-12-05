
from django.contrib.auth.models import AbstractUser
from django.db import models


class User(AbstractUser):

    class Role(models.TextChoices):
        SUPER_ADMIN = "SUPER_ADMIN", "Super Administrator"
        ORGANIZATION_ADMIN = "ORGANIZATION_ADMIN", "Organization Admin"
        CENTER_SUPERVISOR = "CENTER_SUPERVISOR", "Center Supervisor"
        CASEWORKER = "CASEWORKER", "Caseworker"
        DATA_OFFICER = "DATA_OFFICER", "Data Officer"
        PROVIDER = "PROVIDER", "Service Provider"

    email = models.EmailField(unique=True)

    role = models.CharField(
        max_length=30,
        choices=Role.choices,
        default=Role.CASEWORKER,
    )
    class Meta:
        permissions = [
            ("manage_staff", "Can manage platform staff"),
            ("manage_cases", "Can manage cases"),
            ("assign_cases", "Can assign cases"),
            ("manage_referrals", "Can manage referrals"),
            ("view_analytics", "Can view analytics"),
        ]

    def __str__(self):
        return f"{self.username} ({self.get_role_display()})"
