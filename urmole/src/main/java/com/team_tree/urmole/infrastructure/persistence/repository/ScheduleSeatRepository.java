package com.team_tree.urmole.infrastructure.persistence.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.team_tree.urmole.infrastructure.persistence.entity.ScheduleSeatEntity;

import java.util.List;

import com.team_tree.urmole.infrastructure.persistence.entity.ReservationEntity;

public interface ScheduleSeatRepository extends JpaRepository<ScheduleSeatEntity, Long> {
    List<ScheduleSeatEntity> findByMatchScheduleIdAndSeatIdIn(Long matchScheduleId, List<Long> seatIds);

    List<ScheduleSeatEntity> findByReservation(ReservationEntity reservation);
}
