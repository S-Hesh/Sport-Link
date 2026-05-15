package com.sportlink.backend.service;

import com.sportlink.backend.dto.AchievementRequest;
import com.sportlink.backend.dto.AchievementResponse;
import com.sportlink.backend.model.Achievement;
import com.sportlink.backend.model.User;
import com.sportlink.backend.repository.AchievementRepository;
import com.sportlink.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
@RequiredArgsConstructor
public class AchievementService {

    private final AchievementRepository achievementRepository;
    private final UserRepository userRepository;

    @Transactional(readOnly = true)
    public List<AchievementResponse> getByUserId(Long userId) {
        return achievementRepository.findByUserIdOrderByDateDesc(userId)
                .stream()
                .map(AchievementResponse::from)
                .toList();
    }

    public AchievementResponse create(AchievementRequest req, Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        Achievement ach = Achievement.builder()
                .user(user)
                .title(req.title())
                .description(req.description())
                .sport(req.sport())
                .issuer(req.issuer())
                .date(req.date())
                .category(req.category())
                .build();
        return AchievementResponse.from(achievementRepository.save(ach));
    }

    public AchievementResponse update(Long achId, AchievementRequest req, Long userId) {
        Achievement ach = achievementRepository.findByIdAndUserId(achId, userId)
                .orElseThrow(() -> new RuntimeException("Achievement not found or access denied"));
        ach.setTitle(req.title());
        ach.setDescription(req.description());
        ach.setSport(req.sport());
        ach.setIssuer(req.issuer());
        ach.setDate(req.date());
        ach.setCategory(req.category());
        return AchievementResponse.from(achievementRepository.save(ach));
    }

    public void delete(Long achId, Long userId) {
        Achievement ach = achievementRepository.findByIdAndUserId(achId, userId)
                .orElseThrow(() -> new RuntimeException("Achievement not found or access denied"));
        achievementRepository.delete(ach);
    }
}
