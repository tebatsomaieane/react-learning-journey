package com.example.springnotes.service;

import com.example.springnotes.event.NoteChangedEvent;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Component;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.io.IOException;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.CopyOnWriteArrayList;

@Component
public class NoteEventBus {
    private final Map<Long, CopyOnWriteArrayList<SseEmitter>> emitters = new ConcurrentHashMap<>();

    public SseEmitter subscribe(Long ownerId) {
        SseEmitter emitter = new SseEmitter(60_000L);
        emitters.computeIfAbsent(ownerId, ignored -> new CopyOnWriteArrayList<>()).add(emitter);
        emitter.onCompletion(() -> remove(ownerId, emitter));
        emitter.onTimeout(() -> remove(ownerId, emitter));
        emitter.onError((ignored) -> remove(ownerId, emitter));

        try {
            emitter.send(SseEmitter.event().name("ready").data(Map.of("message", "connected")));
        } catch (IOException exception) {
            remove(ownerId, emitter);
        }
        return emitter;
    }

    @EventListener
    public void on(NoteChangedEvent event) {
        List<SseEmitter> ownerEmitters = emitters.get(event.ownerId());
        if (ownerEmitters == null) {
            return;
        }
        for (SseEmitter emitter : ownerEmitters) {
            try {
                emitter.send(SseEmitter.event()
                        .name("notes.changed")
                        .data(Map.of(
                                "type", event.type(),
                                "noteId", event.noteId() == null ? "" : event.noteId()
                        )));
            } catch (IOException | IllegalStateException exception) {
                remove(event.ownerId(), emitter);
            }
        }
    }

    private void remove(Long ownerId, SseEmitter emitter) {
        CopyOnWriteArrayList<SseEmitter> ownerEmitters = emitters.get(ownerId);
        if (ownerEmitters == null) {
            return;
        }
        ownerEmitters.remove(emitter);
        if (ownerEmitters.isEmpty()) {
            emitters.remove(ownerId, ownerEmitters);
        }
    }
}
