package com.team_tree.urmole.interfaces.dto.request.seat;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SeatRequestDTO {
    
    private String rowName;

    private int seatNumber;

    private String status;

    private Long sectionId;
}
