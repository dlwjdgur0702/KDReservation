package com.team_tree.urmole.interfaces.dto.request.stadium_team;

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
}
