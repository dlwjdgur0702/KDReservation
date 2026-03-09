package com.team_tree.urmole.interfaces.dto.request.stadium_team;

import com.team_tree.urmole.interfaces.dto.request.stadium.StadiumRequestDTO;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class StadiumTeamReqDTO {
    private Boolean isHome;

    private Integer priority;

    private Long teamId;

    private StadiumRequestDTO stadium;
}
