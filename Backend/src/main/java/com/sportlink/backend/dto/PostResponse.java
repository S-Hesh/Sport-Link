package com.sportlink.backend.dto;

import com.sportlink.backend.model.Post;

import java.time.LocalDateTime;

public record PostResponse(
        Long id,
        String content,
        String mediaUrl,
        LocalDateTime createdAt,
        UserSummaryDTO author,
        int likeCount,
        int commentCount,
        boolean likedByCurrentUser
) {
    public static PostResponse from(Post post, boolean likedByCurrentUser) {
        return new PostResponse(
                post.getId(),
                post.getContent(),
                post.getMediaUrl(),
                post.getCreatedAt(),
                UserSummaryDTO.from(post.getAuthor()),
                post.getLikeCount(),
                post.getCommentCount(),
                likedByCurrentUser
        );
    }
}
