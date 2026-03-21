package com.team_tree.urmole.infrastructure.persistence.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.team_tree.urmole.infrastructure.persistence.entity.StadiumTeamEntity;

public interface StadiumTeamRepository extends JpaRepository<StadiumTeamEntity, Long> {
    void findByTeamIdAndStadiumId(Long teamId, Long stadiumId);
    void deleteByTeamId(Long teamId);
}
