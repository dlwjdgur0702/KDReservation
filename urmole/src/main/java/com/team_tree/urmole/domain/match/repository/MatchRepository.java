package com.team_tree.urmole.domain.match.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.team_tree.urmole.domain.match.model.Match;

public interface MatchRepository extends JpaRepository<Match, Long>, MatchRepositoryCustom {
}
