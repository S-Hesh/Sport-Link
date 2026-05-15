package com.sportlink.backend.repository;

import com.sportlink.backend.model.PostLike;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.transaction.annotation.Transactional;

import java.util.Optional;

public interface PostLikeRepository extends JpaRepository<PostLike, Long> {
    Optional<PostLike> findByPostIdAndUserId(Long postId, Long userId);

    @Transactional
    void deleteByPostIdAndUserId(Long postId, Long userId);

    int countByPostId(Long postId);

    boolean existsByPostIdAndUserId(Long postId, Long userId);
}
