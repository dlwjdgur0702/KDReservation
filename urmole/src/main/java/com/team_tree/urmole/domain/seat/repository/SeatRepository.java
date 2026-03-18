package com.team_tree.urmole.domain.seat.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.team_tree.urmole.domain.seat.model.Seat;

public interface SeatRepository extends JpaRepository<Seat, Long>{
    
    List<Seat> findBySectionId(Long sectionId);     //특정 섹션에 속한 전체 좌석

    List<Seat> findBySectionIdAndSeatNumber(Long sectionId, Integer seatNumber);        //특정 섹션에 속한 특정 좌석

    void deleteByRowNameAndId(String rowName, Long id);
    
}