from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import MeView, NoteEventStreamView, NoteViewSet, RegisterView

router = DefaultRouter()
router.register("notes", NoteViewSet, basename="note")

urlpatterns = [
    path("auth/register/", RegisterView.as_view(), name="register"),
    path("auth/me/", MeView.as_view(), name="me"),
    path("events/notes/", NoteEventStreamView.as_view(), name="note-events"),
    path("", include(router.urls)),
]
