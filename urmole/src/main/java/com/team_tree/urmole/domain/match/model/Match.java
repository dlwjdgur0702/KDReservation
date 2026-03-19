package com.team_tree.urmole.domain.match.model;

import java.time.LocalDateTime;

import com.team_tree.urmole.domain.stadium.model.Stadium;
import com.team_tree.urmole.domain.team.model.Team;
import com.team_tree.urmole.infrastructure.persistence.entity.MatchEntity;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class Match {
    private Long id;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;

    private Team homeTeam;

    private Team awayTeam;

    private Stadium stadium;

    public static Match fromEntity(MatchEntity entity) {
        return Match.builder()
            .id(entity.getId())
            .homeTeam(Team.fromEntity(entity.getHomeTeam()))
            .awayTeam(Team.fromEntity(entity.getAwayTeam()))
            .stadium(Stadium.fromEntity(entity.getStadium()))
            .createdAt(entity.getCreatedAt())
            .updatedAt(entity.getUpdatedAt())
            .build();

    }

    public MatchEntity toEntity() {
        return MatchEntity.builder()
            .id(id)
            .homeTeam(homeTeam.toEntity())
            .awayTeam(awayTeam.toEntity())
            .stadium(stadium.toEntity())
            .createdAt(createdAt)
            .updatedAt(updatedAt)
            .build();
    }
}