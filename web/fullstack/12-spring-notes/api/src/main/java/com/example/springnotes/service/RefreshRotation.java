package com.example.springnotes.service;

import com.example.springnotes.domain.User;

public record RefreshRotation(User user, String refreshToken) {
}
