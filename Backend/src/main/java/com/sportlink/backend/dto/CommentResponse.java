package com.sportlink.backend.dto;

import com.sportlink.backend.model.Comment;

import java.time.LocalDateTime;

public record CommentResponse(
        Long id,
        String content,
        LocalDateTime createdAt,
        UserSummaryDTO author
) {
    public static CommentResponse from(Comment c) {
        return new CommentResponse(
                c.getId(),
                c.getContent(),
                c.getCreatedAt(),
                UserSummaryDTO.from(c.getAuthor())
        );
    }
}
