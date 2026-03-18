package com.team_tree.urmole.interfaces.dto.request.seat;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class SeatSectionRepuestDTO {
    
    private String name;

    private String floor;

    private int price;

    private Float priceMultiplier;

    private String status;
    
    private Long stadiumId;
}
