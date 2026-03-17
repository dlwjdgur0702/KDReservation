package com.team_tree.urmole.interfaces.dto.response.seat;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class SeatSectionResponseDTO {

    private Long id;
    
    private String name;

    private String floor;

    private float priceMultiplier;

    private int price;

    private String status;

    private Long stadiumId;
    
}
