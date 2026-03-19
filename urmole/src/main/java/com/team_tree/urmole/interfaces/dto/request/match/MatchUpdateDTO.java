package com.team_tree.urmole.interfaces.dto.request.match;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class MatchUpdateDTO {
    private Long homeTeamId;
    
    private Long awayTeamId;

    private Long stadiumId;
}
