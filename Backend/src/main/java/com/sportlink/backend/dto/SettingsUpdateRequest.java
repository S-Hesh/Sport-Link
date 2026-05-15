package com.sportlink.backend.dto;

import jakarta.validation.constraints.Size;

public record SettingsUpdateRequest(
        String fullName,

        @Size(max = 2000, message = "Bio must not exceed 2000 characters")
        String bio,

        String location,
        String sport,
        String userType
) {}
