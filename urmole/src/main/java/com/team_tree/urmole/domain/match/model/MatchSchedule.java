package com.team_tree.urmole.domain.match.model;

import java.time.LocalDateTime;

import com.team_tree.urmole.infrastructure.persistence.entity.MatchScheduleEntity;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MatchSchedule {
    private Long id;

    private LocalDateTime matchDate;

    private String title;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;

    private Match match;

    private MatchScheduleStatus status;

    public static MatchSchedule fromEntity(MatchScheduleEntity entity) {
        return MatchSchedule.builder()
            .id(entity.getId())
            .title(entity.getTitle())
            .matchDate(entity.getMatchDate())
            .createdAt(entity.getCreatedAt())
            .updatedAt(entity.getUpdatedAt())
            .status(entity.getStatus())
            .match(Match.fromEntity(entity.getMatch()))
            .build();

    }
}