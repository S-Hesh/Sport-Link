package com.sportlink.backend.repository;

import com.sportlink.backend.model.Post;
import com.sportlink.backend.model.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface PostRepository extends JpaRepository<Post, Long> {

    List<Post> findByAuthorOrderByCreatedAtDesc(User author);

    Page<Post> findAllByOrderByCreatedAtDesc(Pageable pageable);

    @Query("SELECT p FROM Post p LEFT JOIN FETCH p.author WHERE " +
           "LOWER(p.content) LIKE LOWER(CONCAT('%', :q, '%')) OR " +
           "LOWER(p.author.fullName) LIKE LOWER(CONCAT('%', :q, '%'))")
    List<Post> searchPosts(@Param("q") String q, Pageable pageable);
}
