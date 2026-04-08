package com.team_tree.urmole.infrastructure.persistence.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.team_tree.urmole.infrastructure.persistence.entity.ScheduleSeatEntity;

import java.util.List;

import org.springframework.data.repository.query.Param;
import com.team_tree.urmole.infrastructure.persistence.entity.ReservationEntity;

public interface ScheduleSeatRepository extends JpaRepository<ScheduleSeatEntity, Long> {
    List<ScheduleSeatEntity> findByMatchScheduleIdAndSeatIdIn(Long matchScheduleId, List<Long> seatIds);

    List<ScheduleSeatEntity> findByReservation(ReservationEntity reservation);

    @org.springframework.data.jpa.repository.Query("SELECT ss FROM ScheduleSeatEntity ss JOIN FETCH ss.seat s WHERE ss.matchSchedule.id = :scheduleId AND s.section.id = :sectionId")
    List<ScheduleSeatEntity> findByMatchScheduleIdAndSectionId(@Param("scheduleId") Long scheduleId, @Param("sectionId") Long sectionId);

    @org.springframework.data.jpa.repository.Query("SELECT COUNT(ss) FROM ScheduleSeatEntity ss WHERE ss.matchSchedule.id = :scheduleId AND ss.users.id = :userId AND ss.reservation IS NOT NULL AND ss.reservation.status != com.team_tree.urmole.domain.reservation.model.ReservationStatus.cancelled")
    long countByMatchScheduleIdAndUsersId(@Param("scheduleId") Long scheduleId, @Param("userId") Long userId);

    long countByMatchScheduleId(Long scheduleId);
}
