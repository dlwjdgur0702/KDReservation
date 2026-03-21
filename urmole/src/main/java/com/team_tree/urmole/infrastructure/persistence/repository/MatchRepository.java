package com.team_tree.urmole.infrastructure.persistence.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.team_tree.urmole.infrastructure.persistence.entity.MatchEntity;

public interface MatchRepository extends JpaRepository<MatchEntity, Long> {
    @Query("select m from MatchEntity m where m.homeTeam.id = :homeTeamId and m.awayTeam.id = :awayTeamId and m.stadium.id = :stadiumId")
    Optional<MatchEntity> findByHomeTeamIdAndAwayTeamIdAndStadiumId(@Param("homeTeamId") Long homeTeamId, @Param("awayTeamId") Long awayTeamId, @Param("stadiumId") Long stadiumId);
}