package com.team_tree.urmole.domain.match.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.team_tree.urmole.domain.match.model.Match;

public interface MatchRepository extends JpaRepository<Match, Long>, MatchRepositoryCustom {
    @Query("select m from Match m where m.homeTeam.id = :homeTimeId and m.awayTeam.id = :awayTimeId and m.stadium.id = :stadiumId")
    Optional<Match> findByHomeTimeIdAndAwayTimeIdAndStadiumId(@Param("homeTimeId") Long homeTimeId, @Param("awayTimeId") Long awayTimeId, @Param("stadiumId") Long stadiumId);
}
