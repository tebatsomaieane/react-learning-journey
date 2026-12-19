from django.contrib.auth import get_user_model
from rest_framework import status
from rest_framework.test import APITestCase

from notes.models import Note

User = get_user_model()


class NoteApiTests(APITestCase):
    def test_register_login_and_crud(self):
        reg = self.client.post(
            "/api/auth/register/",
            {"username": "alice", "email": "alice@example.com", "password": "secret123"},
            format="json",
        )
        self.assertEqual(reg.status_code, status.HTTP_201_CREATED)

        login = self.client.post(
            "/api/auth/login/",
            {"username": "alice", "password": "secret123"},
            format="json",
        )
        self.assertEqual(login.status_code, status.HTTP_200_OK)
        token = login.data["access"]
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {token}")

        me = self.client.get("/api/auth/me/")
        self.assertEqual(me.status_code, status.HTTP_200_OK)
        self.assertEqual(me.data["username"], "alice")

        created = self.client.post("/api/notes/", {"title": "First note", "body": "hello"}, format="json")
        self.assertEqual(created.status_code, status.HTTP_201_CREATED)
        note_id = created.data["id"]
        self.assertEqual(Note.objects.count(), 1)

        listing = self.client.get("/api/notes/")
        self.assertEqual(listing.status_code, status.HTTP_200_OK)
        self.assertEqual(len(listing.data), 1)

        updated = self.client.patch(f"/api/notes/{note_id}/", {"status": "done"}, format="json")
        self.assertEqual(updated.status_code, status.HTTP_200_OK)
        self.assertEqual(updated.data["status"], "done")

        deleted = self.client.delete(f"/api/notes/{note_id}/")
        self.assertEqual(deleted.status_code, status.HTTP_204_NO_CONTENT)
        self.assertEqual(Note.objects.count(), 0)

    def test_requires_auth_and_validates_title(self):
        self.assertEqual(self.client.get("/api/notes/").status_code, status.HTTP_401_UNAUTHORIZED)

        User.objects.create_user(username="bob", password="secret123")
        self.client.force_authenticate(user=User.objects.get(username="bob"))
        response = self.client.post("/api/notes/", {"title": "x"}, format="json")
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_owner_isolation(self):
        alice = User.objects.create_user(username="alice", password="secret123")
        bob = User.objects.create_user(username="bob", password="secret123")
        note = Note.objects.create(owner=alice, title="Alice note")
        self.client.force_authenticate(user=bob)
        self.assertEqual(self.client.get(f"/api/notes/{note.id}/").status_code, status.HTTP_404_NOT_FOUND)
