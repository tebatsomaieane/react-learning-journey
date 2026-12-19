package com.example.springnotes.service;

import com.example.springnotes.event.NoteChangedEvent;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Component;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.io.IOException;
import java.util.List;
import java.util.Map;
import java.util.concurrent.CopyOnWriteArrayList;

@Component
public class NoteEventBus {
    private final List<SseEmitter> emitters = new CopyOnWriteArrayList<>();

    public SseEmitter subscribe() {
        SseEmitter emitter = new SseEmitter(60_000L);
        emitters.add(emitter);
        emitter.onCompletion(() -> emitters.remove(emitter));
        emitter.onTimeout(() -> emitters.remove(emitter));

        try {
            emitter.send(SseEmitter.event().name("ready").data(Map.of("message", "connected")));
        } catch (IOException exception) {
            emitters.remove(emitter);
        }
        return emitter;
    }

    @EventListener
    public void on(NoteChangedEvent event) {
        for (SseEmitter emitter : emitters) {
            try {
                emitter.send(SseEmitter.event()
                        .name("notes.changed")
                        .data(Map.of(
                                "type", event.type(),
                                "noteId", event.noteId() == null ? "" : event.noteId()
                        )));
            } catch (IOException | IllegalStateException exception) {
                emitters.remove(emitter);
            }
        }
    }
}
