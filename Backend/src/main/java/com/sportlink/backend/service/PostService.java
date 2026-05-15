package com.sportlink.backend.service;

import com.sportlink.backend.dto.CommentResponse;
import com.sportlink.backend.dto.PostRequest;
import com.sportlink.backend.dto.PostResponse;
import com.sportlink.backend.model.Comment;
import com.sportlink.backend.model.Post;
import com.sportlink.backend.model.PostLike;
import com.sportlink.backend.model.User;
import com.sportlink.backend.repository.CommentRepository;
import com.sportlink.backend.repository.PostLikeRepository;
import com.sportlink.backend.repository.PostRepository;
import com.sportlink.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.NoSuchElementException;

@Service
@Transactional
@RequiredArgsConstructor
public class PostService {

    private final PostRepository postRepository;
    private final UserRepository userRepository;
    private final PostLikeRepository postLikeRepository;
    private final CommentRepository commentRepository;

    @Transactional(readOnly = true)
    public List<PostResponse> getFeed(Pageable pageable, Long currentUserId) {
        return postRepository.findAllByOrderByCreatedAtDesc(pageable)
                .stream()
                .map(post -> PostResponse.from(post,
                        postLikeRepository.existsByPostIdAndUserId(post.getId(), currentUserId)))
                .toList();
    }

    public PostResponse createPost(PostRequest req, Long authorId) {
        User author = userRepository.findById(authorId)
                .orElseThrow(() -> new RuntimeException("User not found: " + authorId));
        Post post = Post.builder()
                .content(req.content())
                .mediaUrl(req.mediaUrl())
                .author(author)
                .build();
        return PostResponse.from(postRepository.save(post), false);
    }

    @Transactional(readOnly = true)
    public List<PostResponse> getPostsByUser(Long userId, Long currentUserId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found: " + userId));
        return postRepository.findByAuthorOrderByCreatedAtDesc(user)
                .stream()
                .map(post -> PostResponse.from(post,
                        postLikeRepository.existsByPostIdAndUserId(post.getId(), currentUserId)))
                .toList();
    }

    public PostResponse toggleLike(Long postId, Long currentUserId) {
        Post post = postRepository.findById(postId)
                .orElseThrow(() -> new NoSuchElementException("Post not found"));
        User user = userRepository.findById(currentUserId)
                .orElseThrow(() -> new NoSuchElementException("User not found"));

        if (postLikeRepository.existsByPostIdAndUserId(postId, currentUserId)) {
            postLikeRepository.deleteByPostIdAndUserId(postId, currentUserId);
            post.setLikeCount(Math.max(0, post.getLikeCount() - 1));
        } else {
            postLikeRepository.save(PostLike.builder().post(post).user(user).build());
            post.setLikeCount(post.getLikeCount() + 1);
        }

        Post saved = postRepository.save(post);
        return PostResponse.from(saved,
                postLikeRepository.existsByPostIdAndUserId(postId, currentUserId));
    }

    public CommentResponse addComment(Long postId, Long currentUserId, String content) {
        if (content == null || content.isBlank()) {
            throw new RuntimeException("Comment cannot be empty");
        }
        Post post = postRepository.findById(postId)
                .orElseThrow(() -> new NoSuchElementException("Post not found"));
        User author = userRepository.findById(currentUserId)
                .orElseThrow(() -> new NoSuchElementException("User not found"));

        Comment saved = commentRepository.save(
                Comment.builder().post(post).author(author).content(content).build());

        post.setCommentCount(post.getCommentCount() + 1);
        postRepository.save(post);

        return CommentResponse.from(saved);
    }

    @Transactional(readOnly = true)
    public List<CommentResponse> getComments(Long postId) {
        if (!postRepository.existsById(postId)) {
            throw new NoSuchElementException("Post not found");
        }
        return commentRepository.findByPostIdOrderByCreatedAtAsc(postId)
                .stream()
                .map(CommentResponse::from)
                .toList();
    }
}
