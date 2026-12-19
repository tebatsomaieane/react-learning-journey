package com.example.springnotes.mapper;

import com.example.springnotes.domain.Note;
import com.example.springnotes.dto.ActivityResponse;
import com.example.springnotes.dto.NoteResponse;

public final class NoteMapper {
    private NoteMapper() {
    }

    public static NoteResponse toResponse(Note note) {
        return new NoteResponse(
                note.getId(),
                note.getTitle(),
                note.getBody(),
                note.getStatus(),
                note.getPriority(),
                note.getDueDate(),
                note.getCreatedAt(),
                note.getUpdatedAt(),
                note.getVersion(),
                note.getActivities().stream()
                        .map(activity -> new ActivityResponse(
                                activity.getId(),
                                activity.getAction(),
                                activity.getActor().getUsername(),
                                activity.getCreatedAt()
                        ))
                        .toList()
        );
    }
}
