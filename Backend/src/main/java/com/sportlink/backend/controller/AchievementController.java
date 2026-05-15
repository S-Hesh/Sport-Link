package com.sportlink.backend.controller;

import com.sportlink.backend.dto.ApiResponse;
import com.sportlink.backend.dto.AchievementRequest;
import com.sportlink.backend.dto.AchievementResponse;
import com.sportlink.backend.service.AchievementService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/achievements")
@RequiredArgsConstructor
public class AchievementController extends BaseController {

    private final AchievementService achievementService;

    @GetMapping("/user/{userId}")
    public ResponseEntity<ApiResponse<List<AchievementResponse>>> getByUser(@PathVariable Long userId) {
        return ResponseEntity.ok(ApiResponse.ok(achievementService.getByUserId(userId)));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<AchievementResponse>> create(
            @Valid @RequestBody AchievementRequest request,
            Authentication auth) {
        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Achievement created", achievementService.create(request, getCurrentUserId(auth))));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<AchievementResponse>> update(
            @PathVariable Long id,
            @Valid @RequestBody AchievementRequest request,
            Authentication auth) {
        return ResponseEntity.ok(ApiResponse.ok("Achievement updated",
                achievementService.update(id, request, getCurrentUserId(auth))));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<String>> delete(
            @PathVariable Long id,
            Authentication auth) {
        achievementService.delete(id, getCurrentUserId(auth));
        return ResponseEntity.ok(ApiResponse.ok("Deleted"));
    }
}
