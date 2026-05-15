package com.sportlink.backend.service;

import com.sportlink.backend.dto.PathwayResponse;
import com.sportlink.backend.dto.PostResponse;
import com.sportlink.backend.dto.SearchResponse;
import com.sportlink.backend.dto.UserSummaryDTO;
import com.sportlink.backend.repository.PathwayRepository;
import com.sportlink.backend.repository.PostLikeRepository;
import com.sportlink.backend.repository.PostRepository;
import com.sportlink.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class SearchService {

    private final UserRepository userRepository;
    private final PostRepository postRepository;
    private final PathwayRepository pathwayRepository;
    private final PostLikeRepository postLikeRepository;

    public SearchResponse search(String query, Long currentUserId) {
        if (query == null || query.trim().length() < 2) {
            return SearchResponse.empty();
        }
        String q = query.trim();
        Pageable top20 = PageRequest.of(0, 20);

        List<UserSummaryDTO> accounts = userRepository.searchUsers(q)
                .stream()
                .limit(10)
                .map(UserSummaryDTO::from)
                .collect(Collectors.toList());

        List<PostResponse> posts = postRepository.searchPosts(q, top20)
                .stream()
                .map(p -> PostResponse.from(p,
                        postLikeRepository.existsByPostIdAndUserId(p.getId(), currentUserId)))
                .collect(Collectors.toList());

        List<PathwayResponse> pathways = pathwayRepository.searchPathways(q)
                .stream()
                .limit(10)
                .map(PathwayResponse::from)
                .collect(Collectors.toList());

        return new SearchResponse(accounts, posts, pathways);
    }
}
