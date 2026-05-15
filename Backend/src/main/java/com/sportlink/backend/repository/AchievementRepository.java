package com.sportlink.backend.repository;

import com.sportlink.backend.model.Achievement;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface AchievementRepository extends JpaRepository<Achievement, Long> {
    List<Achievement> findByUserIdOrderByDateDesc(Long userId);
    List<Achievement> findByUserIdOrderByCreatedAtDesc(Long userId);
    Optional<Achievement> findByIdAndUserId(Long id, Long userId);
}
