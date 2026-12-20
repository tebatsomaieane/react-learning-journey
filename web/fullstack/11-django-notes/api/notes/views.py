import json
import time

from django.db import connection
from django.http import StreamingHttpResponse
from drf_spectacular.utils import OpenApiParameter, OpenApiTypes, extend_schema, inline_serializer
from rest_framework import generics, permissions, serializers, viewsets
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Note
from .permissions import IsOwner
from .serializers import NoteSerializer, RegisterSerializer


@extend_schema(
    tags=["health"],
    summary="Health check",
    auth=[],
    responses=inline_serializer(
        name="HealthResponse",
        fields={
            "status": serializers.CharField(),
            "service": serializers.CharField(),
        },
    ),
)
@api_view(["GET"])
@permission_classes([permissions.AllowAny])
def health(request):
    return Response({"status": "ok", "service": "team-notes-api"})


@extend_schema(tags=["auth"], summary="Register a new user", auth=[])
class RegisterView(generics.CreateAPIView):
    serializer_class = RegisterSerializer
    permission_classes = [permissions.AllowAny]


class MeView(APIView):
    @extend_schema(
        tags=["auth"],
        summary="Get the authenticated user",
        responses=inline_serializer(
            name="MeResponse",
            fields={
                "id": serializers.IntegerField(),
                "username": serializers.CharField(),
                "email": serializers.EmailField(),
            },
        ),
    )
    def get(self, request):
        user = request.user
        return Response({"id": user.id, "username": user.username, "email": user.email})


@extend_schema(tags=["notes"])
class NoteViewSet(viewsets.ModelViewSet):
    serializer_class = NoteSerializer
    permission_classes = [permissions.IsAuthenticated, IsOwner]

    @extend_schema(
        parameters=[
            OpenApiParameter("status", OpenApiTypes.STR, OpenApiParameter.QUERY, required=False),
            OpenApiParameter("priority", OpenApiTypes.STR, OpenApiParameter.QUERY, required=False),
            OpenApiParameter("q", OpenApiTypes.STR, OpenApiParameter.QUERY, required=False),
        ]
    )
    def list(self, request, *args, **kwargs):
        return super().list(request, *args, **kwargs)

    def get_queryset(self):
        if getattr(self, "swagger_fake_view", False):
            return Note.objects.none()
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

    @extend_schema(
        tags=["notes"],
        summary="Server-sent events for note changes",
        responses={(200, "text/event-stream"): OpenApiTypes.STR},
    )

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
