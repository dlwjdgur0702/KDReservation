package com.team_tree.urmole.infrastructure.persistence.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.team_tree.urmole.domain.team.repository.CustomTeamRepository;
import com.team_tree.urmole.infrastructure.persistence.entity.TeamEntity;
import java.util.Optional;

public interface TeamRepository extends JpaRepository<TeamEntity, Long>, CustomTeamRepository {
    Optional<TeamEntity> findByIsMyTeamTrue();
}
