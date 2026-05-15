package com.sportlink.backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

public record AchievementRequest(
        @NotBlank String title,
        @Size(max = 1000) String description,
        String sport,
        String issuer,
        LocalDate date,
        String category
) {}
