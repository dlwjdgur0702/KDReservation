package com.team_tree.urmole.infrastructure.persistence.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.team_tree.urmole.infrastructure.persistence.entity.TicketEntity;

public interface TicketRepository extends JpaRepository<TicketEntity, String> {
    @Query("SELECT t FROM TicketEntity t WHERE t.scheduleSeat.reservation.user.email = :email AND t.scheduleSeat.reservation.id = :reservationId")
    List<TicketEntity> findAllByReservationIdAndUserEmail(@Param("reservationId") Long reservationId, @Param("email") String email);
}
