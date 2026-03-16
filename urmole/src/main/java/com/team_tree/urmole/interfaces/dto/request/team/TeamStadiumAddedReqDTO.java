package com.team_tree.urmole.interfaces.dto.request.team;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class TeamStadiumAddedReqDTO {
    private Long stadiumId;

    private Boolean isHome;

    private Integer priority;
}
