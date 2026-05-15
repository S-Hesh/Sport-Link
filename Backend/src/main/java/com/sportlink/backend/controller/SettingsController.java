package com.sportlink.backend.controller;

import com.sportlink.backend.dto.ApiResponse;
import com.sportlink.backend.dto.SettingsUpdateRequest;
import com.sportlink.backend.dto.UserSummaryDTO;
import com.sportlink.backend.service.SettingsService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/settings")
@RequiredArgsConstructor
public class SettingsController extends BaseController {

    private final SettingsService settingsService;

    @GetMapping
    public ResponseEntity<ApiResponse<UserSummaryDTO>> getSettings(Authentication auth) {
        return ResponseEntity.ok(ApiResponse.ok(settingsService.getSettings(getCurrentUserId(auth))));
    }

    @PutMapping
    public ResponseEntity<ApiResponse<UserSummaryDTO>> updateSettings(
            @Valid @RequestBody SettingsUpdateRequest request,
            Authentication auth) {
        return ResponseEntity.ok(ApiResponse.ok(
                "Settings updated",
                settingsService.updateSettings(request, getCurrentUserId(auth))));
    }

    @PostMapping("/avatar")
    public ResponseEntity<ApiResponse<UserSummaryDTO>> updateAvatar(
            @RequestBody Map<String, String> body,
            Authentication auth) {
        String avatarUrl = body.get("avatarUrl");
        if (avatarUrl == null || avatarUrl.isBlank()) {
            return ResponseEntity.badRequest().body(ApiResponse.error("avatarUrl is required"));
        }
        return ResponseEntity.ok(ApiResponse.ok(
                "Avatar updated",
                settingsService.updateAvatar(avatarUrl, getCurrentUserId(auth))));
    }
}
