package com.team_tree.urmole.interfaces.dto.request.match_schedule;

import java.time.LocalDateTime;

import jakarta.validation.constraints.Min;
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

    private String title;

    private Long homeTeamId;

    private Long awayTeamId;

    private Long stadiumId;
}
