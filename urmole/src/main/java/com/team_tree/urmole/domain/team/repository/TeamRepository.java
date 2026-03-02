package com.team_tree.urmole.domain.team.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.team_tree.urmole.domain.team.model.Team;


public interface TeamRepository extends JpaRepository<Team, Long> {
}