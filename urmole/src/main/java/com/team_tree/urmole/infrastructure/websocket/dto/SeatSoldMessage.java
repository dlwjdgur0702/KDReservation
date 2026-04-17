package com.team_tree.urmole.infrastructure.websocket.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SeatSoldMessage {
    private Long scheduleId;
    private Long sectionId;
    private Long seatId;
    private String status;  // "reserved"
}
