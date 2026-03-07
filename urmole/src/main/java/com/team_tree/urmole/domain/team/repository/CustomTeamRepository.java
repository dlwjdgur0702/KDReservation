package com.team_tree.urmole.domain.team.repository;

import java.util.Optional;

import com.team_tree.urmole.domain.team.model.Team;

public interface CustomTeamRepository {
    public Optional<Team> findWithStadiumsById(Long id);

    public java.util.List<Team> findAllWithStadiums();
}
