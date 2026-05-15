package com.sportlink.backend.controller;

import com.sportlink.backend.dto.ApiResponse;
import com.sportlink.backend.dto.ExperienceRequest;
import com.sportlink.backend.dto.ExperienceResponse;
import com.sportlink.backend.service.ExperienceService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/experiences")
@RequiredArgsConstructor
public class ExperienceController extends BaseController {

    private final ExperienceService experienceService;

    @GetMapping("/user/{userId}")
    public ResponseEntity<ApiResponse<List<ExperienceResponse>>> getByUser(@PathVariable Long userId) {
        return ResponseEntity.ok(ApiResponse.ok(experienceService.getByUserId(userId)));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<ExperienceResponse>> create(
            @Valid @RequestBody ExperienceRequest request,
            Authentication auth) {
        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Experience created", experienceService.create(request, getCurrentUserId(auth))));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<ExperienceResponse>> update(
            @PathVariable Long id,
            @Valid @RequestBody ExperienceRequest request,
            Authentication auth) {
        return ResponseEntity.ok(ApiResponse.ok("Experience updated",
                experienceService.update(id, request, getCurrentUserId(auth))));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<String>> delete(
            @PathVariable Long id,
            Authentication auth) {
        experienceService.delete(id, getCurrentUserId(auth));
        return ResponseEntity.ok(ApiResponse.ok("Deleted"));
    }
}
