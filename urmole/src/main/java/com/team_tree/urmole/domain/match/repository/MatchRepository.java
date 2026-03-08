package com.team_tree.urmole.domain.match.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.team_tree.urmole.domain.match.model.Match;

public interface MatchRepository extends JpaRepository<Match, Long> {
    @Query("select m from Match m where m.homeTeam.id = :homeTeamId and m.awayTeam.id = :awayTeamId and m.stadium.id = :stadiumId")
    Optional<Match> findByHomeTeamIdAndAwayTeamIdAndStadiumId(@Param("homeTeamId") Long homeTeamId, @Param("awayTeamId") Long awayTeamId, @Param("stadiumId") Long stadiumId);
}
