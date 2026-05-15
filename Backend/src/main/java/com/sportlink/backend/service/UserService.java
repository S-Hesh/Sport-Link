package com.sportlink.backend.service;

import com.sportlink.backend.dto.AuthResponse;
import com.sportlink.backend.dto.LoginRequest;
import com.sportlink.backend.dto.RegisterRequest;
import com.sportlink.backend.dto.UserSummaryDTO;
import com.sportlink.backend.model.User;
import com.sportlink.backend.repository.UserRepository;
import com.sportlink.backend.security.JwtTokenProvider;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider jwtTokenProvider;

    public AuthResponse register(RegisterRequest req) {
        if (userRepository.findByEmail(req.email().toLowerCase().trim()).isPresent()) {
            throw new RuntimeException("Email already in use: " + req.email());
        }
        User user = User.builder()
                .email(req.email().toLowerCase().trim())
                .passwordHash(passwordEncoder.encode(req.password()))
                .fullName(req.fullName().trim())
                .sport(req.sport())
                .userType(req.userType())
                .build();
        User saved = userRepository.save(user);
        return new AuthResponse(jwtTokenProvider.generateToken(saved), UserSummaryDTO.from(saved));
    }

    public AuthResponse login(LoginRequest req) {
        User user = userRepository.findByEmail(req.email().toLowerCase().trim())
                .orElseThrow(() -> new RuntimeException("Invalid email or password"));
        if (!passwordEncoder.matches(req.password(), user.getPasswordHash())) {
            throw new RuntimeException("Invalid email or password");
        }
        return new AuthResponse(jwtTokenProvider.generateToken(user), UserSummaryDTO.from(user));
    }

    @Transactional(readOnly = true)
    public UserSummaryDTO getCurrentUser(Long userId) {
        return getUserById(userId);
    }

    @Transactional(readOnly = true)
    public UserSummaryDTO getUserById(Long userId) {
        return UserSummaryDTO.from(
                userRepository.findById(userId)
                        .orElseThrow(() -> new RuntimeException("User not found: " + userId))
        );
    }
}
