package com.team_tree.urmole.domain.match_schedule.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.team_tree.urmole.domain.match_schedule.model.MatchSchedule;

public interface MatchScheduleRepository extends JpaRepository<MatchSchedule, Long>, MatchScheduleCustomRepository {
    
}
