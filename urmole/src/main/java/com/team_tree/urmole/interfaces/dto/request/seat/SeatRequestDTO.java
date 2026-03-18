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

    // TODO: SeatStatus는 Enum으로 바꿔야 할듯
    private String status;

    private Long sectionId;
}
