package com.team_tree.urmole.domain.seat.repository;

import java.util.List;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import com.team_tree.urmole.domain.seat.model.SeatSection;

public interface SeatSectionRepository extends JpaRepository<SeatSection, Long>{

    @EntityGraph(attributePaths = {"stadium"})
    List<SeatSection> findByStadiumId(Long id);

    @EntityGraph(attributePaths = {"stadium"})
    @Query("select ss from SeatSection ss join fetch ss.stadium s")
    List<SeatSection> findAll();
    
}
