package com.team_tree.urmole.interfaces.dto.request.match_schedule;

import java.time.LocalDateTime;

import org.springframework.format.annotation.DateTimeFormat;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MatchScheduleSearchDTO {
    private String keyword;
    private String title;
    private Long homeTeamId;
    private Long awayTeamId;
    private Long stadiumId;

    @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME)
    private LocalDateTime createdAfter;

    @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME)
    private LocalDateTime createdBefore;

    private String sort;
    private boolean isDesc;
}
