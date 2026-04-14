package com.team_tree.urmole.infrastructure.persistence.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.team_tree.urmole.infrastructure.persistence.entity.TicketEntity;

public interface TicketRepository extends JpaRepository<TicketEntity, String> {
    
    
}
