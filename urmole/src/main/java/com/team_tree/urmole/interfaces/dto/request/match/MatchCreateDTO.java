package com.team_tree.urmole.interfaces.dto.request.match;

import com.team_tree.urmole.domain.team.model.Team;
import com.team_tree.urmole.domain.stadium.model.Stadium;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class MatchCreateDTO {
    private String title;

    private Team homeTeam;
    
    private Team awayTeam;

    private Stadium stadium;
}
