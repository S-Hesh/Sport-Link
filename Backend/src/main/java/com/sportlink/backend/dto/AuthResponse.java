package com.sportlink.backend.dto;

public record AuthResponse(
        String token,
        UserSummaryDTO user
) {}
