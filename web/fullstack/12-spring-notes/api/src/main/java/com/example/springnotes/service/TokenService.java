package com.example.springnotes.service;

import com.example.springnotes.domain.RefreshToken;
import com.example.springnotes.domain.User;
import com.example.springnotes.exception.InvalidTokenException;
import com.example.springnotes.repository.RefreshTokenRepository;
import com.example.springnotes.security.UserPrincipal;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.Date;
import java.util.HexFormat;
import java.util.UUID;

@Service
public class TokenService {
    private final SecretKey key;
    private final RefreshTokenRepository refreshTokens;
    private final Clock clock;
    private final long accessMinutes;
    private final long refreshDays;

    public TokenService(
            @Value("${app.jwt.secret}") String secret,
            @Value("${app.jwt.access-minutes}") long accessMinutes,
            @Value("${app.jwt.refresh-days}") long refreshDays,
            RefreshTokenRepository refreshTokens
    ) {
        this.key = Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8));
        this.accessMinutes = accessMinutes;
        this.refreshDays = refreshDays;
        this.refreshTokens = refreshTokens;
        this.clock = Clock.systemUTC();
    }

    public String generateAccessToken(UserPrincipal principal) {
        Instant now = clock.instant();
        return Jwts.builder()
                .subject(principal.getUsername())
                .claim("uid", principal.getId())
                .claim("role", principal.getRole())
                .issuedAt(Date.from(now))
                .expiration(Date.from(now.plus(Duration.ofMinutes(accessMinutes))))
                .signWith(key)
                .compact();
    }

    public String issueRefreshToken(User user) {
        String raw = UUID.randomUUID() + "." + UUID.randomUUID();
        RefreshToken token = new RefreshToken(
                user,
                hash(raw),
                clock.instant().plus(Duration.ofDays(refreshDays))
        );
        refreshTokens.save(token);
        return raw;
    }

    public RefreshRotation rotate(String rawToken) {
        RefreshToken stored = refreshTokens.findByTokenHash(hash(rawToken))
                .orElseThrow(() -> new InvalidTokenException("Invalid refresh token"));

        Instant now = clock.instant();
        if (stored.isRevoked() || !stored.getExpiresAt().isAfter(now)) {
            throw new InvalidTokenException("Refresh token is expired or revoked");
        }

        stored.revoke(now);
        refreshTokens.save(stored);
        User user = stored.getUser();
        return new RefreshRotation(user, issueRefreshToken(user));
    }

    public void revoke(String rawToken) {
        RefreshToken stored = refreshTokens.findByTokenHash(hash(rawToken))
                .orElseThrow(() -> new InvalidTokenException("Invalid refresh token"));
        stored.revoke(clock.instant());
        refreshTokens.save(stored);
    }

    public String parseSubject(String token) {
        try {
            return Jwts.parser()
                    .verifyWith(key)
                    .build()
                    .parseSignedClaims(token)
                    .getPayload()
                    .getSubject();
        } catch (JwtException exception) {
            throw new InvalidTokenException("Invalid access token");
        }
    }

    public String hash(String value) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            return HexFormat.of().formatHex(digest.digest(value.getBytes(StandardCharsets.UTF_8)));
        } catch (NoSuchAlgorithmException exception) {
            throw new IllegalStateException("SHA-256 is unavailable", exception);
        }
    }

    public long accessSeconds() {
        return accessMinutes * 60;
    }
}
