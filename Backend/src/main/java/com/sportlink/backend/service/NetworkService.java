package com.sportlink.backend.service;

import com.sportlink.backend.dto.UserSummaryDTO;
import com.sportlink.backend.model.Connection;
import com.sportlink.backend.model.User;
import com.sportlink.backend.repository.ConnectionRepository;
import com.sportlink.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
@Transactional
@RequiredArgsConstructor
public class NetworkService {

    private final ConnectionRepository connectionRepository;
    private final UserRepository userRepository;

    @Transactional(readOnly = true)
    public List<UserSummaryDTO> getMembers(Long currentUserId) {
        User currentUser = findUser(currentUserId);
        return connectionRepository.findByRequesterOrAddressee(currentUser, currentUser)
                .stream()
                .filter(c -> "ACCEPTED".equals(c.getStatus()))
                .map(c -> {
                    User other = c.getRequester().getId().equals(currentUserId)
                            ? c.getAddressee() : c.getRequester();
                    return UserSummaryDTO.from(other);
                })
                .toList();
    }

    @Transactional(readOnly = true)
    public List<UserSummaryDTO> getSuggested(Long currentUserId) {
        List<Long> connectedIds = new ArrayList<>(connectionRepository.findConnectedUserIds(currentUserId));
        connectedIds.add(currentUserId);

        return userRepository.findAll()
                .stream()
                .filter(u -> !connectedIds.contains(u.getId()))
                .map(UserSummaryDTO::from)
                .limit(10)
                .collect(Collectors.toList());
    }

    public void follow(Long requesterId, Long targetId) {
        if (requesterId.equals(targetId)) {
            throw new RuntimeException("Cannot follow yourself");
        }
        User requester = findUser(requesterId);
        User addressee = findUser(targetId);

        if (connectionRepository.existsByRequesterAndAddressee(requester, addressee)
                || connectionRepository.existsByRequesterAndAddressee(addressee, requester)) {
            throw new RuntimeException("Connection already exists between these users");
        }
        connectionRepository.save(
                Connection.builder()
                        .requester(requester)
                        .addressee(addressee)
                        .status("ACCEPTED")
                        .build()
        );
    }

    private User findUser(Long id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found: " + id));
    }
}
