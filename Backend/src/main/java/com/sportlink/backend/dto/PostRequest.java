package com.sportlink.backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record PostRequest(
        @NotBlank(message = "Post content is required")
        @Size(max = 2000, message = "Content must not exceed 2000 characters")
        String content,

        String mediaUrl
) {}
