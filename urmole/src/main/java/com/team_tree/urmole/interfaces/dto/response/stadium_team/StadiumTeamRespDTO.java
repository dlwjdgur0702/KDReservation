package com.team_tree.urmole.interfaces.dto.response.stadium_team;

import com.team_tree.urmole.interfaces.dto.response.Stadium.StadiumResponseDTO;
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
    private TeamRespDTO team;

    private StadiumResponseDTO stadium;
}
