package com.sportlink.backend.service;

import com.sportlink.backend.dto.ExperienceRequest;
import com.sportlink.backend.dto.ExperienceResponse;
import com.sportlink.backend.model.Experience;
import com.sportlink.backend.model.User;
import com.sportlink.backend.repository.ExperienceRepository;
import com.sportlink.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
@RequiredArgsConstructor
public class ExperienceService {

    private final ExperienceRepository experienceRepository;
    private final UserRepository userRepository;

    @Transactional(readOnly = true)
    public List<ExperienceResponse> getByUserId(Long userId) {
        return experienceRepository.findByUserIdOrderByStartDateDesc(userId)
                .stream()
                .map(ExperienceResponse::from)
                .toList();
    }

    public ExperienceResponse create(ExperienceRequest req, Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        Experience exp = Experience.builder()
                .user(user)
                .title(req.title())
                .organisation(req.organisation())
                .sport(req.sport())
                .location(req.location())
                .description(req.description())
                .startDate(req.startDate())
                .endDate(req.endDate())
                .currentlyWorking(req.currentlyWorking())
                .build();
        return ExperienceResponse.from(experienceRepository.save(exp));
    }

    public ExperienceResponse update(Long expId, ExperienceRequest req, Long userId) {
        Experience exp = experienceRepository.findByIdAndUserId(expId, userId)
                .orElseThrow(() -> new RuntimeException("Experience not found or access denied"));
        exp.setTitle(req.title());
        exp.setOrganisation(req.organisation());
        exp.setSport(req.sport());
        exp.setLocation(req.location());
        exp.setDescription(req.description());
        exp.setStartDate(req.startDate());
        exp.setEndDate(req.endDate());
        exp.setCurrentlyWorking(req.currentlyWorking());
        return ExperienceResponse.from(experienceRepository.save(exp));
    }

    public void delete(Long expId, Long userId) {
        Experience exp = experienceRepository.findByIdAndUserId(expId, userId)
                .orElseThrow(() -> new RuntimeException("Experience not found or access denied"));
        experienceRepository.delete(exp);
    }
}
