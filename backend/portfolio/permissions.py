from rest_framework.permissions import BasePermission


class IsStaffUser(BasePermission):
    """Only authenticated staff accounts may write or read admin data."""

    message = "Admin access required."

    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated and request.user.is_staff)
