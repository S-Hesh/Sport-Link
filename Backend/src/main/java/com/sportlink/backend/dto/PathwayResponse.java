package com.sportlink.backend.dto;

import com.sportlink.backend.model.PathwayOpportunity;

import java.time.LocalDate;
import java.time.LocalDateTime;

public record PathwayResponse(
        Long id,
        String title,
        String description,
        String sport,
        String location,
        LocalDate deadline,
        UserSummaryDTO postedBy,
        LocalDateTime createdAt
) {
    public static PathwayResponse from(PathwayOpportunity p) {
        return new PathwayResponse(
                p.getId(),
                p.getTitle(),
                p.getDescription(),
                p.getSport(),
                p.getLocation(),
                p.getDeadline(),
                p.getPostedBy() != null ? UserSummaryDTO.from(p.getPostedBy()) : null,
                p.getCreatedAt()
        );
    }
}
