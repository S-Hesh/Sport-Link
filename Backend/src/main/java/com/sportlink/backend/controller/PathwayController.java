package com.sportlink.backend.controller;

import com.sportlink.backend.dto.ApiResponse;
import com.sportlink.backend.dto.PathwayRequest;
import com.sportlink.backend.dto.PathwayResponse;
import com.sportlink.backend.service.PathwayService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/pathways")
@RequiredArgsConstructor
public class PathwayController extends BaseController {

    private final PathwayService pathwayService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<PathwayResponse>>> getAll(Authentication auth) {
        return ResponseEntity.ok(ApiResponse.ok(pathwayService.getAll()));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<PathwayResponse>> create(
            @Valid @RequestBody PathwayRequest request,
            Authentication auth) {
        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Opportunity created", pathwayService.create(request, getCurrentUserId(auth))));
    }
}
