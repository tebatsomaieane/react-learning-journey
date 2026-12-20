package com.example.springnotes.web;

import com.example.springnotes.security.UserPrincipal;
import com.example.springnotes.service.NoteEventBus;
import org.springframework.http.MediaType;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

@RestController
@RequestMapping("/api/events")
public class NoteEventController {
    private final NoteEventBus eventBus;

    public NoteEventController(NoteEventBus eventBus) {
        this.eventBus = eventBus;
    }

    @GetMapping(value = "/notes", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    SseEmitter notes(@AuthenticationPrincipal UserPrincipal principal) {
        return eventBus.subscribe(principal.getId());
    }
}
