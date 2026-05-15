package com.sportlink.backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

public record PathwayRequest(
        @NotBlank(message = "Title is required")
        String title,

        @Size(max = 2000, message = "Description must not exceed 2000 characters")
        String description,

        String sport,
        String location,
        LocalDate deadline
) {}
