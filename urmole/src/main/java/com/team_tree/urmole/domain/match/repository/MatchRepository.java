package com.team_tree.urmole.domain.match.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import com.team_tree.urmole.domain.match.model.Match;

public interface MatchRepository extends JpaRepository<Match, Long>, MatchRepositoryCustom {
    @Query("select m from Match m where m.homeTime.id = :homeTimeId and m.awayTime.id = awayTimeId and m.stadium.id = :stadiumId")
    Optional<Match> findByHomeTimeIdAndAwayTimeIdAndStadiumId(Long homeTimeId, Long awayTimeId, Long stadiumId);
}
