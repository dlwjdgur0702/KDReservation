package com.team_tree.urmole.domain.team.repository;

import java.util.List;
import java.util.Optional;

import com.team_tree.urmole.infrastructure.persistence.entity.TeamEntity;

public interface CustomTeamRepository {
    public Optional<TeamEntity> findWithStadiumsById(Long id);

    public List<TeamEntity> findAllWithStadiums();

    public Optional<TeamEntity> deleteTeamFlag(Long id);
}
