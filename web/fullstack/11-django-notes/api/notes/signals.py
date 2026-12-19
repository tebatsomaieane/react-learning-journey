from django.contrib.auth import get_user_model
from django.db.models.signals import post_save
from django.dispatch import receiver

from .models import Note, NoteActivity

User = get_user_model()


@receiver(post_save, sender=Note)
def record_note_activity(sender, instance, created, **kwargs):
    action = "created" if created else "updated"
    NoteActivity.objects.create(note=instance, actor=instance.owner, action=action)
