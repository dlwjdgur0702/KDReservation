package com.team_tree.urmole.infrastructure.persistence.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.team_tree.urmole.infrastructure.persistence.entity.StadiumViewpointEntity;

public interface StadiumViewpointRepository extends JpaRepository<StadiumViewpointEntity, Long> {

    boolean existsBySeatId(Long seatId);
    
}
