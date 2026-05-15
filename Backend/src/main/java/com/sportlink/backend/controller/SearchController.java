package com.sportlink.backend.controller;

import com.sportlink.backend.dto.ApiResponse;
import com.sportlink.backend.dto.SearchResponse;
import com.sportlink.backend.service.SearchService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/search")
@RequiredArgsConstructor
public class SearchController extends BaseController {

    private final SearchService searchService;

    @GetMapping
    public ResponseEntity<ApiResponse<SearchResponse>> search(
            @RequestParam(required = false, defaultValue = "") String q,
            Authentication auth) {
        return ResponseEntity.ok(
                ApiResponse.ok(searchService.search(q, getCurrentUserId(auth)))
        );
    }
}
