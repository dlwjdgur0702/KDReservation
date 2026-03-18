package com.team_tree.urmole.domain.match.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.team_tree.urmole.domain.match.model.MatchSchedule;

public interface MatchScheduleRepository extends JpaRepository<MatchSchedule, Long>, MatchScheduleCustomRepository {
    
}
