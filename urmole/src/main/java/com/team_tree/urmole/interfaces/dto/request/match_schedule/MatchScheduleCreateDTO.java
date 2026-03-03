package com.team_tree.urmole.interfaces.dto.request.match_schedule;

import java.time.LocalDateTime;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class MatchScheduleCreateDTO {
    private LocalDateTime matchDate;

    @Builder.Default
    private LocalDateTime createdAt = LocalDateTime.now();

    @Builder.Default
    private LocalDateTime updatedAt = LocalDateTime.now();

    private Long homeTeamId;

    private Long awayTeamId;

    private Long stadiumId;
}
