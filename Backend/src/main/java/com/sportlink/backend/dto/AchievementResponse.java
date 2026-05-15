package com.sportlink.backend.dto;

import com.sportlink.backend.model.Achievement;

import java.time.LocalDate;
import java.time.LocalDateTime;

public record AchievementResponse(
        Long id,
        String title,
        String description,
        String sport,
        String issuer,
        String category,
        LocalDate date,
        LocalDateTime createdAt
) {
    public static AchievementResponse from(Achievement a) {
        return new AchievementResponse(
                a.getId(),
                a.getTitle(),
                a.getDescription(),
                a.getSport(),
                a.getIssuer(),
                a.getCategory(),
                a.getDate(),
                a.getCreatedAt()
        );
    }
}
