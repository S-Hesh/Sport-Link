package com.sportlink.backend.repository;

import com.sportlink.backend.model.PathwayOpportunity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface PathwayRepository extends JpaRepository<PathwayOpportunity, Long> {

    List<PathwayOpportunity> findAllByOrderByCreatedAtDesc();

    @Query("SELECT p FROM PathwayOpportunity p LEFT JOIN FETCH p.postedBy WHERE " +
           "LOWER(p.title) LIKE LOWER(CONCAT('%', :q, '%')) OR " +
           "LOWER(p.description) LIKE LOWER(CONCAT('%', :q, '%')) OR " +
           "LOWER(p.sport) LIKE LOWER(CONCAT('%', :q, '%')) OR " +
           "LOWER(p.location) LIKE LOWER(CONCAT('%', :q, '%'))")
    List<PathwayOpportunity> searchPathways(@Param("q") String q);
}
