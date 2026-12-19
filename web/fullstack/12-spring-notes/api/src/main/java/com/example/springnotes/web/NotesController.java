package com.example.springnotes.web;

import com.example.springnotes.domain.NoteStatus;
import com.example.springnotes.dto.NoteRequest;
import com.example.springnotes.dto.NoteResponse;
import com.example.springnotes.dto.PagedResponse;
import com.example.springnotes.security.UserPrincipal;
import com.example.springnotes.service.NoteService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/notes")
@Validated
public class NotesController {
    private final NoteService noteService;

    public NotesController(NoteService noteService) {
        this.noteService = noteService;
    }

    @GetMapping
    PagedResponse<NoteResponse> list(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam(required = false) NoteStatus status,
            @RequestParam(required = false) String q,
            @RequestParam(defaultValue = "0") @Min(0) int page,
            @RequestParam(defaultValue = "20") @Min(1) @Max(100) int size
    ) {
        return noteService.list(principal.getId(), status, q, page, size);
    }

    @GetMapping("/{id}")
    NoteResponse get(@AuthenticationPrincipal UserPrincipal principal, @PathVariable Long id) {
        return noteService.get(principal.getId(), id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    NoteResponse create(@AuthenticationPrincipal UserPrincipal principal, @Valid @RequestBody NoteRequest request) {
        return noteService.create(principal.getId(), request);
    }

    @PatchMapping("/{id}")
    NoteResponse update(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long id,
            @Valid @RequestBody NoteRequest request
    ) {
        return noteService.update(principal.getId(), id, request);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void delete(@AuthenticationPrincipal UserPrincipal principal, @PathVariable Long id) {
        noteService.delete(principal.getId(), id);
    }
}
