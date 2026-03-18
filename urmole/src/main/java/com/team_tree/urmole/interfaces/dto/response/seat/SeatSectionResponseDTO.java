package com.team_tree.urmole.interfaces.dto.response.seat;

import java.time.LocalDateTime;

import com.team_tree.urmole.interfaces.dto.response.stadium.StadiumResponseDTO;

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

    private StadiumResponseDTO stadium;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;
    
}
