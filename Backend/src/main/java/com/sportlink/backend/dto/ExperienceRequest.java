package com.sportlink.backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

public record ExperienceRequest(
        @NotBlank String title,
        @NotBlank String organisation,
        String sport,
        String location,
        @Size(max = 1000) String description,
        LocalDate startDate,
        LocalDate endDate,
        boolean currentlyWorking
) {}
