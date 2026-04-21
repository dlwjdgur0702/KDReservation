package com.team_tree.urmole.infrastructure.persistence.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.team_tree.urmole.infrastructure.persistence.entity.ReservationEntity;
import com.team_tree.urmole.infrastructure.persistence.entity.ScheduleSeatEntity;

public interface ScheduleSeatRepository extends JpaRepository<ScheduleSeatEntity, Long> {
    List<ScheduleSeatEntity> findByMatchScheduleIdAndSeatIdIn(Long matchScheduleId, List<Long> seatIds);

    List<ScheduleSeatEntity> findByReservation(ReservationEntity reservation);

    List<ScheduleSeatEntity> findByReservationId(Long reservationId);

    @org.springframework.data.jpa.repository.Query("SELECT ss FROM ScheduleSeatEntity ss JOIN FETCH ss.seat s WHERE ss.matchSchedule.id = :scheduleId AND s.section.id = :sectionId")
    List<ScheduleSeatEntity> findByMatchScheduleIdAndSectionId(@Param("scheduleId") Long scheduleId, @Param("sectionId") Long sectionId);

    @org.springframework.data.jpa.repository.Query("SELECT COUNT(ss) FROM ScheduleSeatEntity ss WHERE ss.matchSchedule.id = :scheduleId AND ss.users.id = :userId AND ss.reservation IS NOT NULL AND ss.reservation.status != com.team_tree.urmole.domain.reservation.model.ReservationStatus.cancelled")
    long countByMatchScheduleIdAndUsersId(@Param("scheduleId") Long scheduleId, @Param("userId") Long userId);

    long countByMatchScheduleId(Long scheduleId);

    interface ScheduleSeatWithPaymentProjection {
        Long getId();
        Long getSeatId();
        String getRowName();
        Integer getSeatNumber();
        Integer getPrice();
        String getPaymentStatus();
    }

    @Query("""
        SELECT CASE WHEN COUNT(ss) = 0 THEN true ELSE false END
        FROM ScheduleSeatEntity ss
        JOIN ss.seat s
        WHERE ss.matchSchedule.id = :scheduleId
        AND s.section.id = :sectionId
        AND ss.users IS NULL
        AND ss.reservation IS NULL
    """)
    boolean noExistsForSeatReservation(
        @Param("scheduleId") Long scheduleId,
        @Param("sectionId") Long sectionId
    );

    @org.springframework.data.jpa.repository.Query("""
        SELECT ss.id as id,
               s.id as seatId,
               s.rowName as rowName,
               s.seatNumber as seatNumber,
               sec.price as price,
               p.status as paymentStatus
        FROM ScheduleSeatEntity ss
        JOIN ss.seat s
        JOIN s.section sec
        LEFT JOIN ss.reservation r
        LEFT JOIN r.payment p
        WHERE ss.matchSchedule.id = :scheduleId
          AND sec.id = :sectionId
    """)
    List<ScheduleSeatWithPaymentProjection> findSeatsWithPaymentStatus(
        @Param("scheduleId") Long scheduleId,
        @Param("sectionId") Long sectionId
    );
}
