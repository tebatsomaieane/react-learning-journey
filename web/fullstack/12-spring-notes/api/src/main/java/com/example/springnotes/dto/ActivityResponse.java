package com.example.springnotes.dto;

import java.time.Instant;

public record ActivityResponse(Long id, String action, String actor, Instant createdAt) {
}
