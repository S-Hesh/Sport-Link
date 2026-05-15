package com.sportlink.backend.service;

import com.sportlink.backend.dto.SettingsUpdateRequest;
import com.sportlink.backend.dto.UserSummaryDTO;
import com.sportlink.backend.model.User;
import com.sportlink.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
@RequiredArgsConstructor
public class SettingsService {

    private final UserRepository userRepository;

    @Transactional(readOnly = true)
    public UserSummaryDTO getSettings(Long userId) {
        return UserSummaryDTO.from(findUser(userId));
    }

    public UserSummaryDTO updateSettings(SettingsUpdateRequest req, Long userId) {
        User user = findUser(userId);
        if (req.fullName() != null && !req.fullName().isBlank()) {
            user.setFullName(req.fullName().trim());
        }
        if (req.bio() != null) {
            user.setBio(req.bio());
        }
        if (req.location() != null) {
            user.setLocation(req.location());
        }
        if (req.sport() != null) {
            user.setSport(req.sport());
        }
        if (req.userType() != null) {
            user.setUserType(req.userType());
        }
        return UserSummaryDTO.from(userRepository.save(user));
    }

    public UserSummaryDTO updateAvatar(String avatarUrl, Long userId) {
        User user = findUser(userId);
        user.setAvatarUrl(avatarUrl);
        return UserSummaryDTO.from(userRepository.save(user));
    }

    private User findUser(Long id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found: " + id));
    }
}
