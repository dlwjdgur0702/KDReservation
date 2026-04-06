package com.team_tree.urmole.infrastructure.persistence.repository;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.team_tree.urmole.domain.reservation.model.ReservationStatus;
import com.team_tree.urmole.infrastructure.persistence.entity.ReservationEntity;

public interface ReservationRepository extends JpaRepository<ReservationEntity, Long> {

    List<ReservationEntity> findByUserIdOrderByCreatedAtDesc(Long userId);

    List<ReservationEntity> findByStatusAndExpiresAtBefore(ReservationStatus status, LocalDateTime now);

    List<ReservationEntity> findByUserIdAndStatus(@Param("userId") Long userId, @Param("status") ReservationStatus status);

    @Query("SELECT r FROM ReservationEntity r WHERE r.reservation_code = :reservationCode")
    java.util.Optional<ReservationEntity> findByReservationCode(@Param("reservationCode") String reservationCode);
}
