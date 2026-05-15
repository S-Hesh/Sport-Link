package com.sportlink.backend.dto;

import java.util.Collections;
import java.util.List;

public record SearchResponse(
        List<UserSummaryDTO> accounts,
        List<PostResponse> posts,
        List<PathwayResponse> pathways
) {
    public static SearchResponse empty() {
        return new SearchResponse(
                Collections.emptyList(),
                Collections.emptyList(),
                Collections.emptyList()
        );
    }
}
