package com.example.springnotes.service;

import com.example.springnotes.domain.User;
import com.example.springnotes.dto.AuthResponse;
import com.example.springnotes.dto.LoginRequest;
import com.example.springnotes.dto.RegisterRequest;
import com.example.springnotes.dto.RefreshRequest;
import com.example.springnotes.dto.UserResponse;
import com.example.springnotes.exception.DuplicateResourceException;
import com.example.springnotes.exception.ResourceNotFoundException;
import com.example.springnotes.repository.UserRepository;
import com.example.springnotes.security.UserPrincipal;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class AuthService {
    private final UserRepository users;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final TokenService tokenService;

    public AuthService(
            UserRepository users,
            PasswordEncoder passwordEncoder,
            AuthenticationManager authenticationManager,
            TokenService tokenService
    ) {
        this.users = users;
        this.passwordEncoder = passwordEncoder;
        this.authenticationManager = authenticationManager;
        this.tokenService = tokenService;
    }

    public AuthResponse register(RegisterRequest request) {
        if (users.existsByUsername(request.username())) {
            throw new DuplicateResourceException("Username is already taken");
        }
        if (users.existsByEmail(request.email())) {
            throw new DuplicateResourceException("Email is already registered");
        }

        User user = new User(
                request.username(),
                request.email(),
                passwordEncoder.encode(request.password())
        );
        return issueTokens(users.save(user), null);
    }

    public AuthResponse login(LoginRequest request) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.username(), request.password())
        );
        UserPrincipal principal = (UserPrincipal) authentication.getPrincipal();
        User user = users.findById(principal.getId())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        return issueTokens(user, null);
    }

    public AuthResponse refresh(RefreshRequest request) {
        RefreshRotation rotation = tokenService.rotate(request.refreshToken());
        return issueTokens(rotation.user(), rotation.refreshToken());
    }

    public void logout(String refreshToken) {
        tokenService.revoke(refreshToken);
    }

    @Transactional(readOnly = true)
    public UserResponse me(Long userId) {
        User user = users.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        return new UserResponse(
                user.getId(),
                user.getUsername(),
                user.getEmail(),
                user.getRole(),
                user.getCreatedAt()
        );
    }

    private AuthResponse issueTokens(User user, String refreshToken) {
        UserPrincipal principal = new UserPrincipal(user);
        String accessToken = tokenService.generateAccessToken(principal);
        String refresh = refreshToken != null ? refreshToken : tokenService.issueRefreshToken(user);
        return new AuthResponse(accessToken, refresh, "Bearer", tokenService.accessSeconds());
    }
}
