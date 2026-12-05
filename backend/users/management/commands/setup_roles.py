
from django.core.management.base import BaseCommand
from django.contrib.auth.models import Group, Permission
from django.contrib.contenttypes.models import ContentType

from users.models import User


ROLE_PERMISSIONS = {
    "Organization Admin": [
        "manage_staff",
        "manage_cases",
        "assign_cases",
        "manage_referrals",
        "view_analytics",
    ],
    "Center Supervisor": [
        "manage_cases",
        "assign_cases",
        "manage_referrals",
        "view_analytics",
    ],
    "Caseworker": [
        "manage_cases",
        "manage_referrals",
    ],
    "Data Officer": [
        "view_analytics",
    ],
}


class Command(BaseCommand):
    help = "Create platform role groups and assign permissions."

    def handle(self, *args, **options):
        content_type = ContentType.objects.get_for_model(User)

        for group_name, codenames in ROLE_PERMISSIONS.items():
            group, _ = Group.objects.get_or_create(
                name=group_name
            )

            permissions = Permission.objects.filter(
                content_type=content_type,
                codename__in=codenames,
            )

            found = set(permissions.values_list("codename", flat=True))
            missing = set(codenames) - found

            if missing:
                self.stderr.write(
                    f"Missing permissions for {group_name}: {missing}"
                )
                continue

            group.permissions.set(permissions)

            self.stdout.write(
                self.style.SUCCESS(
                    f"Configured {group_name}"
                )
            )

        self.stdout.write(
            self.style.SUCCESS("Role setup completed.")
        )
