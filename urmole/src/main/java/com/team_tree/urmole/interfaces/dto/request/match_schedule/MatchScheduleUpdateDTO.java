package com.team_tree.urmole.interfaces.dto.request.match_schedule;

import java.time.LocalDateTime;

import jakarta.validation.constraints.FutureOrPresent;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MatchScheduleUpdateDTO {
    @FutureOrPresent(message = "경기일은 현재 또는 미래여야 합니다")
    private LocalDateTime matchDate;

    private String title;

    private Long homeTeamId;

    private Long awayTeamId;

    private Long stadiumId;
}
