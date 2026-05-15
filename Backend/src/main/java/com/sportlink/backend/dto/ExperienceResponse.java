package com.sportlink.backend.dto;

import com.sportlink.backend.model.Experience;

import java.time.LocalDate;
import java.time.LocalDateTime;

public record ExperienceResponse(
        Long id,
        String title,
        String organisation,
        String sport,
        String location,
        String description,
        LocalDate startDate,
        LocalDate endDate,
        boolean currentlyWorking,
        LocalDateTime createdAt
) {
    public static ExperienceResponse from(Experience e) {
        return new ExperienceResponse(
                e.getId(),
                e.getTitle(),
                e.getOrganisation(),
                e.getSport(),
                e.getLocation(),
                e.getDescription(),
                e.getStartDate(),
                e.getEndDate(),
                e.isCurrentlyWorking(),
                e.getCreatedAt()
        );
    }
}
