package com.team_tree.urmole.interfaces.dto.response.stadium;

import lombok.Data;

@Data
public class StadiumViewpointResponseDTO {

    private Long id;

    private String image_url;

    private boolean interruptedSight;

    private String stadiumName;

    private String seatName;
    
}
