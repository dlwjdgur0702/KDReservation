package com.team_tree.urmole.interfaces.dto.response.seat;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SeatResponseDTO {

    private Long id;

    private String rowName;

    private int seatNumber;

    private int price;

    private String status;

    private int version;

    private Long sectionId;
    
}
