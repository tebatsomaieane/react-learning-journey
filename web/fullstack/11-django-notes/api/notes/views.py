import json
import time

from django.db import connection
from django.http import StreamingHttpResponse
from rest_framework import generics, permissions, status, viewsets
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Note
from .permissions import IsOwner
from .serializers import NoteSerializer, RegisterSerializer


@api_view(["GET"])
@permission_classes([permissions.AllowAny])
def health(request):
    return Response({"status": "ok", "service": "team-notes-api"})


class RegisterView(generics.CreateAPIView):
    serializer_class = RegisterSerializer
    permission_classes = [permissions.AllowAny]


class MeView(APIView):
    def get(self, request):
        user = request.user
        return Response({"id": user.id, "username": user.username, "email": user.email})


class NoteViewSet(viewsets.ModelViewSet):
    serializer_class = NoteSerializer
    permission_classes = [permissions.IsAuthenticated, IsOwner]

    def get_queryset(self):
        queryset = (
            Note.objects.filter(owner=self.request.user)
            .select_related("owner")
            .prefetch_related("activities__actor")
        )
        status_value = self.request.query_params.get("status")
        priority = self.request.query_params.get("priority")
        q = self.request.query_params.get("q")
        if status_value:
            queryset = queryset.filter(status=status_value)
        if priority:
            queryset = queryset.filter(priority=priority)
        if q:
            queryset = queryset.filter(title__icontains=q.strip())
        return queryset

    def perform_create(self, serializer):
        serializer.save(owner=self.request.user)


class NoteEventStreamView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        user = request.user
        last_seen = Note.objects.filter(owner=user).order_by("-updated_at").values_list(
            "updated_at", flat=True
        ).first()

        def stream():
            nonlocal last_seen
            deadline = time.monotonic() + 25
            while time.monotonic() < deadline:
                latest = (
                    Note.objects.filter(owner=user)
                    .order_by("-updated_at")
                    .values_list("updated_at", flat=True)
                    .first()
                )
                if latest != last_seen:
                    last_seen = latest
                    payload = {
                        "type": "notes.changed",
                        "at": latest.isoformat() if latest else None,
                    }
                    yield f"event: notes.changed\ndata: {json.dumps(payload)}\n\n"
                    return
                yield ": keep-alive\n\n"
                time.sleep(2)
                connection.close_if_unusable_or_obsolete()

        response = StreamingHttpResponse(stream(), content_type="text/event-stream")
        response["Cache-Control"] = "no-cache"
        response["X-Accel-Buffering"] = "no"
        return response
