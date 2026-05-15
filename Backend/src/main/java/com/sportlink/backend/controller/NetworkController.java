package com.sportlink.backend.controller;

import com.sportlink.backend.dto.ApiResponse;
import com.sportlink.backend.dto.FollowRequest;
import com.sportlink.backend.dto.UserSummaryDTO;
import com.sportlink.backend.service.NetworkService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/network")
@RequiredArgsConstructor
public class NetworkController extends BaseController {

    private final NetworkService networkService;

    @GetMapping("/members")
    public ResponseEntity<ApiResponse<List<UserSummaryDTO>>> getMembers(Authentication auth) {
        return ResponseEntity.ok(ApiResponse.ok(networkService.getMembers(getCurrentUserId(auth))));
    }

    @GetMapping("/suggested")
    public ResponseEntity<ApiResponse<List<UserSummaryDTO>>> getSuggested(Authentication auth) {
        return ResponseEntity.ok(ApiResponse.ok(networkService.getSuggested(getCurrentUserId(auth))));
    }

    @PostMapping("/follow")
    public ResponseEntity<ApiResponse<Void>> follow(
            @Valid @RequestBody FollowRequest request,
            Authentication auth) {
        networkService.follow(getCurrentUserId(auth), request.targetUserId());
        return ResponseEntity.ok(ApiResponse.ok("Followed successfully", null));
    }
}
