package com.example.springnotes.event;

public record NoteChangedEvent(String type, Long noteId, Long ownerId) {
}
