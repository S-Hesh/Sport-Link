package com.sportlink.backend.dto;

import com.sportlink.backend.model.Connection;
import com.sportlink.backend.model.User;

public record ConnectionResponse(
        Long id,
        UserSummaryDTO user,
        String status
) {
    /** Returns the connection from the perspective of currentUserId — the "other" user is the user field. */
    public static ConnectionResponse from(Connection conn, Long currentUserId) {
        User other = conn.getRequester().getId().equals(currentUserId)
                ? conn.getAddressee()
                : conn.getRequester();
        return new ConnectionResponse(conn.getId(), UserSummaryDTO.from(other), conn.getStatus());
    }
}
