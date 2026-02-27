package com.team_tree.urmole.interfaces.dto.request.match;

import java.time.LocalDateTime;

import com.team_tree.urmole.domain.team.model.Team;
import com.team_tree.urmole.domain.team.model.Venue;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class MatchDTO {
    private Long id;
    private String title;
    private LocalDateTime matchDate;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    private Team homeTime;
    
    private Team awayTime;

    private Venue venue;
}
