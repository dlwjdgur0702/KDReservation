package com.team_tree.urmole.interfaces.dto.request.match;

import java.time.LocalDateTime;

import org.springframework.format.annotation.DateTimeFormat;

import lombok.Getter;

@Getter
public class MatchSearchRequestDTO {
    private String keyword;
    private String title;
    private Long homeTeamId;
    private Long awayTeamId;
    private Long venueId;

    @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME)
    private LocalDateTime createdAfter;

    @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME)
    private LocalDateTime createdBefore;

    private String sort;
}
