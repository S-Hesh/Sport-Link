package com.sportlink.backend.repository;

import com.sportlink.backend.model.Experience;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ExperienceRepository extends JpaRepository<Experience, Long> {
    List<Experience> findByUserIdOrderByStartDateDesc(Long userId);
    List<Experience> findByUserIdOrderByCreatedAtDesc(Long userId);
    Optional<Experience> findByIdAndUserId(Long id, Long userId);
}
