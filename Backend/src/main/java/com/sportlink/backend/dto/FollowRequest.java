package com.sportlink.backend.dto;

import jakarta.validation.constraints.NotNull;

public record FollowRequest(
        @NotNull(message = "Target user ID is required")
        Long targetUserId
) {}
