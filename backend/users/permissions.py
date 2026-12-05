
from rest_framework.permissions import BasePermission


class IsSuperAdmin(BasePermission):
    message = "Super administrator access is required."

    def has_permission(self, request, view):
        return (
            request.user.is_authenticated
            and request.user.is_superuser
        )


class HasPermission(BasePermission):
    permission_codename = None

    def has_permission(self, request, view):
        if not request.user.is_authenticated:
            return False

        if request.user.is_superuser:
            return True

        if not self.permission_codename:
            return False

        return request.user.has_perm(
            self.permission_codename
        )
