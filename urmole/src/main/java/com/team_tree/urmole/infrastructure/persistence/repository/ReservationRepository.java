package com.team_tree.urmole.infrastructure.persistence.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.team_tree.urmole.infrastructure.persistence.entity.ReservationEntity;

public interface ReservationRepository extends JpaRepository<ReservationEntity, Long>{
    
}
