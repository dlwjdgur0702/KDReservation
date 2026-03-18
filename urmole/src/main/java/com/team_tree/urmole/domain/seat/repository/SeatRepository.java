package com.team_tree.urmole.domain.seat.repository;

import java.util.List;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import com.team_tree.urmole.domain.seat.model.Seat;

public interface SeatRepository extends JpaRepository<Seat, Long>{
    
    @EntityGraph(attributePaths = {"section", "section.stadium"})
    List<Seat> findBySectionId(Long sectionId);     //특정 섹션에 속한 전체 좌석

    @EntityGraph(attributePaths = {"section", "section.stadium"})
    @Query("select s from Seat s join fetch s.section sec join fetch sec.stadium st")
    List<Seat> findBySectionIdAndSeatNumber(Long sectionId, Integer seatNumber);        //특정 섹션에 속한 특정 좌석

    @EntityGraph(attributePaths = {"section", "section.stadium"})
    @Query("select s from Seat s join fetch s.section sec join fetch sec.stadium st")
    List<Seat> findAll();

    void deleteByRowNameAndSectionId(String rowName, Long id);
    
}