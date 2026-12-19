from rest_framework.permissions import SAFE_METHODS, BasePermission


class IsOwner(BasePermission):
    message = "You can only modify your own notes."

    def has_object_permission(self, request, view, obj):
        if request.method in SAFE_METHODS:
            return obj.owner_id == request.user.id
        return obj.owner_id == request.user.id
