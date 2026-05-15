package com.sportlink.backend.service;

import com.sportlink.backend.dto.PathwayRequest;
import com.sportlink.backend.dto.PathwayResponse;
import com.sportlink.backend.model.PathwayOpportunity;
import com.sportlink.backend.model.User;
import com.sportlink.backend.repository.PathwayRepository;
import com.sportlink.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
@RequiredArgsConstructor
public class PathwayService {

    private final PathwayRepository pathwayRepository;
    private final UserRepository userRepository;

    @Transactional(readOnly = true)
    public List<PathwayResponse> getAll() {
        return pathwayRepository.findAllByOrderByCreatedAtDesc()
                .stream()
                .map(PathwayResponse::from)
                .toList();
    }

    public PathwayResponse create(PathwayRequest req, Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found: " + userId));
        PathwayOpportunity opportunity = PathwayOpportunity.builder()
                .title(req.title())
                .description(req.description())
                .sport(req.sport())
                .location(req.location())
                .deadline(req.deadline())
                .postedBy(user)
                .build();
        return PathwayResponse.from(pathwayRepository.save(opportunity));
    }
}
