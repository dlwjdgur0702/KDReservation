package com.team_tree.urmole.domain.seat.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.team_tree.urmole.domain.seat.model.SeatSection;

public interface SeatSectionRepository extends JpaRepository<SeatSection, Long>{

    List<SeatSection> findByStadiumId(Long id);
    
}
