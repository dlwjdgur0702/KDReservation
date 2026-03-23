package com.team_tree.urmole.infrastructure.persistence.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.team_tree.urmole.domain.stadium.model.StadiumViewpoint;

public interface StadiumViewpointRepository extends JpaRepository<StadiumViewpoint, Long> {
    
}
