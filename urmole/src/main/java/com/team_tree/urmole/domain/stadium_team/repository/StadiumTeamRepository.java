package com.team_tree.urmole.domain.stadium_team.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.team_tree.urmole.domain.stadium_team.model.StadiumTeam;

public interface StadiumTeamRepository extends JpaRepository<StadiumTeam, Long> {
    void deleteByTeamId(Long teamId);
}
