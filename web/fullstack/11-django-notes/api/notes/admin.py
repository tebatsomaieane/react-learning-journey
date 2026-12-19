from django.contrib import admin

from .models import Note, NoteActivity


@admin.register(Note)
class NoteAdmin(admin.ModelAdmin):
    list_display = ("id", "title", "owner", "status", "priority", "due_date", "updated_at")
    list_filter = ("status", "priority", "due_date")
    search_fields = ("title", "body", "owner__username")
    autocomplete_fields = ("owner",)


@admin.register(NoteActivity)
class NoteActivityAdmin(admin.ModelAdmin):
    list_display = ("id", "note", "actor", "action", "created_at")
    list_filter = ("action",)
    search_fields = ("note__title", "actor__username")
