package com.example.springnotes.dto;

import com.example.springnotes.domain.NotePriority;
import com.example.springnotes.domain.NoteStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

public record NoteRequest(
        @NotBlank @Size(min = 1, max = 120) String title,
        @Size(max = 4000) String body,
        @NotNull NoteStatus status,
        @NotNull NotePriority priority,
        LocalDate dueDate
) {
}
