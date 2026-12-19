package com.example.springnotes.dto;

import com.example.springnotes.domain.NotePriority;
import com.example.springnotes.domain.NoteStatus;

import java.time.Instant;
import java.time.LocalDate;
import java.util.List;

public record NoteResponse(
        Long id,
        String title,
        String body,
        NoteStatus status,
        NotePriority priority,
        LocalDate dueDate,
        Instant createdAt,
        Instant updatedAt,
        Long version,
        List<ActivityResponse> activities
) {
}
