package com.team_tree.urmole.domain.seat.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.team_tree.urmole.domain.seat.model.Seat;

public interface SeatRepository extends JpaRepository<Seat, Long>{
    
}