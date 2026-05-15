package com.sportlink.backend.dto;

import com.sportlink.backend.model.User;

public record UserSummaryDTO(
        Long id,
        String fullName,
        String email,
        String sport,
        String userType,
        String avatarUrl,
        String bio,
        String location
) {
    public static UserSummaryDTO from(User user) {
        return new UserSummaryDTO(
                user.getId(),
                user.getFullName(),
                user.getEmail(),
                user.getSport(),
                user.getUserType(),
                user.getAvatarUrl(),
                user.getBio(),
                user.getLocation()
        );
    }
}
