from rest_framework.permissions import BasePermission


class IsDonor(BasePermission):
    def has_permission(self, request, view):
        return request.user.is_authenticated and request.user.role == 'donor'


class IsReceiver(BasePermission):
    def has_permission(self, request, view):
        return request.user.is_authenticated and request.user.role == 'receiver'


class IsVerifiedReceiver(BasePermission):
    message = "Your account must be verified by an admin before you can claim food."

    def has_permission(self, request, view):
        user = request.user
        return user.is_authenticated and user.role == 'receiver' and user.is_verified


class IsAdminRole(BasePermission):
    def has_permission(self, request, view):
        return request.user.is_authenticated and request.user.role == 'admin'