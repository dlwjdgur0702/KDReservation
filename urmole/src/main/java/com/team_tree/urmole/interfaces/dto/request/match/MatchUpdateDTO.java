package com.team_tree.urmole.interfaces.dto.request.match;

import java.time.LocalDateTime;

import com.team_tree.urmole.domain.stadium.model.Stadium;
import com.team_tree.urmole.domain.team.model.Team;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class MatchUpdateDTO {
    private Team homeTeam;
    
    private Team awayTeam;

    private Stadium stadium;
}
