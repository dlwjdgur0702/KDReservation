package com.team_tree.urmole.interfaces.dto.request.seat;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class SeatSectionRepuestDTO {
    
    private String name;

    private String floor;

    private Integer price;

    private Float priceMultiplier;

    private String status;
    
    private Long stadiumId;
}
