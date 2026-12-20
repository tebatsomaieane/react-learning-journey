package com.example.springnotes.service;

import com.example.springnotes.domain.Note;
import com.example.springnotes.domain.NoteActivity;
import com.example.springnotes.domain.NoteStatus;
import com.example.springnotes.domain.User;
import com.example.springnotes.dto.NoteRequest;
import com.example.springnotes.dto.NoteResponse;
import com.example.springnotes.dto.PagedResponse;
import com.example.springnotes.event.NoteChangedEvent;
import com.example.springnotes.exception.ResourceNotFoundException;
import com.example.springnotes.mapper.NoteMapper;
import com.example.springnotes.repository.NoteActivityRepository;
import com.example.springnotes.repository.NoteRepository;
import com.example.springnotes.repository.UserRepository;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
@Transactional
public class NoteService {
    private final NoteRepository notes;
    private final NoteActivityRepository activities;
    private final UserRepository users;
    private final ApplicationEventPublisher publisher;

    public NoteService(
            NoteRepository notes,
            NoteActivityRepository activities,
            UserRepository users,
            ApplicationEventPublisher publisher
    ) {
        this.notes = notes;
        this.activities = activities;
        this.users = users;
        this.publisher = publisher;
    }

    @Transactional(readOnly = true)
    public PagedResponse<NoteResponse> list(
            Long ownerId,
            NoteStatus status,
            String query,
            int page,
            int size
    ) {
        String cleanQuery = query == null || query.isBlank() ? null : query.trim();
        Page<Long> ids = notes.searchIds(
                ownerId,
                status,
                cleanQuery,
                PageRequest.of(page, size, Sort.by("updatedAt").descending())
        );
        List<Note> loaded = notes.findWithActivitiesByIdIn(ids.getContent());
        Map<Long, Note> byId = loaded.stream().collect(Collectors.toMap(Note::getId, Function.identity()));
        List<NoteResponse> content = ids.getContent().stream()
                .map(byId::get)
                .filter(java.util.Objects::nonNull)
                .sorted(Comparator.comparing(Note::getUpdatedAt).reversed())
                .map(NoteMapper::toResponse)
                .toList();
        return new PagedResponse<>(
                content,
                ids.getNumber(),
                ids.getSize(),
                ids.getTotalElements(),
                ids.getTotalPages()
        );
    }

    @Transactional(readOnly = true)
    public NoteResponse get(Long ownerId, Long noteId) {
        return NoteMapper.toResponse(owned(ownerId, noteId));
    }

    public NoteResponse create(Long ownerId, NoteRequest request) {
        User owner = owner(ownerId);
        Note note = new Note();
        note.setOwner(owner);
        apply(note, request);
        Note saved = notes.save(note);
        record(saved, owner, "created");
        saved = notes.saveAndFlush(saved);
        publisher.publishEvent(new NoteChangedEvent("created", saved.getId(), ownerId));
        return NoteMapper.toResponse(saved);
    }

    public NoteResponse update(Long ownerId, Long noteId, NoteRequest request) {
        Note note = owned(ownerId, noteId);
        User owner = note.getOwner();
        apply(note, request);
        record(note, owner, "updated");
        Note saved = notes.saveAndFlush(note);
        publisher.publishEvent(new NoteChangedEvent("updated", saved.getId(), ownerId));
        return NoteMapper.toResponse(saved);
    }

    public void delete(Long ownerId, Long noteId) {
        Note note = owned(ownerId, noteId);
        notes.delete(note);
        publisher.publishEvent(new NoteChangedEvent("deleted", noteId, ownerId));
    }

    private User owner(Long ownerId) {
        return users.findById(ownerId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }

    private Note owned(Long ownerId, Long noteId) {
        return notes.findOwned(noteId, ownerId)
                .orElseThrow(() -> new ResourceNotFoundException("Note not found"));
    }

    private void apply(Note note, NoteRequest request) {
        note.setTitle(request.title());
        note.setBody(request.body() == null ? "" : request.body());
        note.setStatus(request.status());
        note.setPriority(request.priority());
        note.setDueDate(request.dueDate());
    }

    private void record(Note note, User actor, String action) {
        NoteActivity activity = new NoteActivity(note, actor, action);
        activities.save(activity);
        note.getActivities().add(activity);
    }
}
