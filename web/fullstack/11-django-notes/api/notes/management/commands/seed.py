from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand

from notes.models import Note

User = get_user_model()


class Command(BaseCommand):
    help = "Create demo users and notes for local learning"

    def handle(self, *args, **options):
        user, created = User.objects.get_or_create(username="alice", defaults={"email": "alice@example.com"})
        if created:
            user.set_password("secret123")
            user.save()
        for i in range(1, 4):
            Note.objects.get_or_create(
                owner=user,
                title=f"Demo note {i}",
                defaults={"body": "Created by the seed command", "status": "todo"},
            )
        self.stdout.write(self.style.SUCCESS("Seeded user alice / secret123 with 3 notes"))
