package com.sportlink.backend.repository;

import com.sportlink.backend.model.Connection;
import com.sportlink.backend.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface ConnectionRepository extends JpaRepository<Connection, Long> {

    Optional<Connection> findByRequesterAndAddressee(User requester, User addressee);

    List<Connection> findByAddresseeAndStatus(User addressee, String status);

    List<Connection> findByRequesterOrAddressee(User requester, User addressee);

    boolean existsByRequesterAndAddressee(User requester, User addressee);

    @Query("SELECT CASE WHEN c.requester.id = :userId THEN c.addressee.id " +
           "ELSE c.requester.id END FROM Connection c " +
           "WHERE c.requester.id = :userId OR c.addressee.id = :userId")
    List<Long> findConnectedUserIds(@Param("userId") Long userId);
}
