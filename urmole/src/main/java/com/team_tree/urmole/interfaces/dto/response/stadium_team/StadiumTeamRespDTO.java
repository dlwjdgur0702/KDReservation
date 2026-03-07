package com.team_tree.urmole.interfaces.dto.response.stadium_team;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.team_tree.urmole.interfaces.dto.response.stadium.StadiumResponseDTO;
import com.team_tree.urmole.interfaces.dto.response.team.TeamRespDTO;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class StadiumTeamRespDTO {
    private Long id;

    private TeamRespDTO team;

    private StadiumResponseDTO stadium;

    private boolean isHome;
    private Integer priority;
}

