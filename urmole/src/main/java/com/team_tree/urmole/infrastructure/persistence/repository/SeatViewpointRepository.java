package com.team_tree.urmole.infrastructure.persistence.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.team_tree.urmole.infrastructure.persistence.entity.SeatViewpointEntity;

public interface SeatViewpointRepository extends JpaRepository<SeatViewpointEntity, Long> {
    
}
