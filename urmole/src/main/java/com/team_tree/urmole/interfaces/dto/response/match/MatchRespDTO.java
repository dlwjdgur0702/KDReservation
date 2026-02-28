package com.team_tree.urmole.interfaces.dto.response.match;

import java.time.LocalDateTime;

import com.team_tree.urmole.domain.team.model.Team;
import com.team_tree.urmole.domain.team.model.Venue;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MatchRespDTO {
    private Long id;
    private String title;
    private LocalDateTime matchDate;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    private Team homeTime;

    private Team awayTime;

    private Venue venue;
}
