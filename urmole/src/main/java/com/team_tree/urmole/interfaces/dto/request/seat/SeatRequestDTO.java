package com.team_tree.urmole.interfaces.dto.request.seat;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class SeatRequestDTO {
    
    private String rowName;

    private int seatNumber;

    private String status;

    private Long sectionId;
}
