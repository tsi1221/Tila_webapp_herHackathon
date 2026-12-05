
from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from django.contrib.auth.models import Group

from .models import User


ROLE_GROUPS = {
    User.Role.ORGANIZATION_ADMIN: "Organization Admin",
    User.Role.CENTER_SUPERVISOR: "Center Supervisor",
    User.Role.CASEWORKER: "Caseworker",
    User.Role.DATA_OFFICER: "Data Officer",
}


@admin.register(User)
class CustomUserAdmin(UserAdmin):

    fieldsets = UserAdmin.fieldsets + (
        ("Platform Information", {"fields": ("role",)}),
    )

    add_fieldsets = UserAdmin.add_fieldsets + (
        ("Platform Information", {"fields": ("role",)}),
    )

    list_display = (
        "username",
        "email",
        "role",
        "is_active",
        "is_staff",
        "is_superuser",
    )

    list_filter = ("role", "is_active")
    search_fields = ("username", "email", "first_name", "last_name")

    def save_model(self, request, obj, form, change):
        if not request.user.is_superuser:
            raise PermissionError(
                "Only a superuser can manage staff accounts."
            )

        if obj.is_superuser:
            raise PermissionError(
                "Do not create superuser accounts through staff management."
            )

        obj.is_staff = False
        super().save_model(request, obj, form, change)

        group_name = ROLE_GROUPS.get(obj.role)

        if group_name:
            group = Group.objects.get(name=group_name)
            obj.groups.set([group])
        else:
            obj.groups.clear()
