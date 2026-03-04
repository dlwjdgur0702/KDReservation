package com.team_tree.urmole.interfaces.dto.request.Stadium;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class StadiumViewpointRequestDTO {
    
    private String image_url;

    private boolean interruptedSight;

    private Long seatsId;

    private Long stadiumId;

}
