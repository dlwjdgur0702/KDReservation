package com.team_tree.urmole.infrastructure.persistence.repository;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import com.team_tree.urmole.domain.reservation.model.ReservationStatus;
import com.team_tree.urmole.infrastructure.persistence.entity.ReservationEntity;

public interface ReservationRepository extends JpaRepository<ReservationEntity, Long>, com.team_tree.urmole.domain.reservation.repository.ReservationCustomRepository {

    @Query("SELECT r FROM ReservationEntity r WHERE " +
           "(:status IS NULL OR r.status = :status) AND " +
           "(:term IS NULL OR " +
           "(:category = 'reservation_code' AND r.reservation_code LIKE %:term%) OR " +
           "(:category = 'email' AND r.user.email LIKE %:term%))")
    @EntityGraph(attributePaths = {"user", "payment", "matchScheduleEntity", "matchScheduleEntity.match", "matchScheduleEntity.match.stadium"})
    Page<ReservationEntity> searchReservations(@Param("category") String category,
                                               @Param("term") String term,
                                               @Param("status") ReservationStatus status,
                                               Pageable pageable);

    @EntityGraph(attributePaths = {"scheduleSeats", "user", "payment", "matchScheduleEntity", "matchScheduleEntity.match", "matchScheduleEntity.match.stadium"})
    java.util.Optional<ReservationEntity> findWithDetailsById(Long id);

    @EntityGraph(attributePaths = {"user", "payment", "matchScheduleEntity", "matchScheduleEntity.match", "matchScheduleEntity.match.stadium"})
    Page<ReservationEntity> findAll(Pageable pageable);
    // 상태별 페이징 조회
    Page<ReservationEntity> findByStatus(ReservationStatus status, Pageable pageable);

    List<ReservationEntity> findByUserIdOrderByCreatedAtDesc(Long userId);

    List<ReservationEntity> findByStatusAndExpiresAtBefore(ReservationStatus status, LocalDateTime now);

    List<ReservationEntity> findByUserIdAndStatus(@Param("userId") Long userId, @Param("status") ReservationStatus status);

    List<ReservationEntity> findByMatchScheduleEntityIdAndStatus(Long matchScheduleId, ReservationStatus status);

    @Query("SELECT r FROM ReservationEntity r WHERE r.reservation_code = :reservationCode")
    java.util.Optional<ReservationEntity> findByReservationCode(@Param("reservationCode") String reservationCode);
}
