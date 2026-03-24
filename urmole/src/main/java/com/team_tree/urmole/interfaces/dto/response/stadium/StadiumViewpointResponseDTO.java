package com.team_tree.urmole.interfaces.dto.response.stadium;

import java.time.LocalDateTime;

import lombok.Data;

@Data
public class StadiumViewpointResponseDTO {

    private Long id;

    private String image_url;

    private boolean interruptedSight;

    private String seatName;
    
    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;
    
}
