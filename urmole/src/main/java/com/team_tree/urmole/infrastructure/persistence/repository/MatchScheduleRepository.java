package com.team_tree.urmole.infrastructure.persistence.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.team_tree.urmole.domain.match.repository.MatchScheduleCustomRepository;
import com.team_tree.urmole.infrastructure.persistence.entity.MatchScheduleEntity;

public interface MatchScheduleRepository extends JpaRepository<MatchScheduleEntity, Long>, MatchScheduleCustomRepository {
    
}
