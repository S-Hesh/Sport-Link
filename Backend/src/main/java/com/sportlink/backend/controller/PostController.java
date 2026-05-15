package com.sportlink.backend.controller;

import com.sportlink.backend.dto.ApiResponse;
import com.sportlink.backend.dto.CommentResponse;
import com.sportlink.backend.dto.PostRequest;
import com.sportlink.backend.dto.PostResponse;
import com.sportlink.backend.service.PostService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/posts")
@RequiredArgsConstructor
public class PostController extends BaseController {

    private final PostService postService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<PostResponse>>> getFeed(
            @PageableDefault(page = 0, size = 10) Pageable pageable,
            Authentication auth) {
        return ResponseEntity.ok(ApiResponse.ok(postService.getFeed(pageable, getCurrentUserId(auth))));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<PostResponse>> createPost(
            @Valid @RequestBody PostRequest request,
            Authentication auth) {
        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Post created", postService.createPost(request, getCurrentUserId(auth))));
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<ApiResponse<List<PostResponse>>> getPostsByUser(
            @PathVariable Long userId,
            Authentication auth) {
        return ResponseEntity.ok(ApiResponse.ok(postService.getPostsByUser(userId, getCurrentUserId(auth))));
    }

    @PatchMapping("/{id}/like")
    public ResponseEntity<ApiResponse<PostResponse>> toggleLike(
            @PathVariable Long id,
            Authentication auth) {
        return ResponseEntity.ok(ApiResponse.ok(postService.toggleLike(id, getCurrentUserId(auth))));
    }

    @PostMapping("/{id}/comments")
    public ResponseEntity<ApiResponse<CommentResponse>> addComment(
            @PathVariable Long id,
            @RequestBody Map<String, String> body,
            Authentication auth) {
        String content = body.get("content");
        if (content == null || content.isBlank()) {
            return ResponseEntity.badRequest().body(ApiResponse.error("content is required"));
        }
        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Comment added",
                        postService.addComment(id, getCurrentUserId(auth), content)));
    }

    @GetMapping("/{id}/comments")
    public ResponseEntity<ApiResponse<List<CommentResponse>>> getComments(
            @PathVariable Long id,
            Authentication auth) {
        return ResponseEntity.ok(ApiResponse.ok(postService.getComments(id)));
    }
}
