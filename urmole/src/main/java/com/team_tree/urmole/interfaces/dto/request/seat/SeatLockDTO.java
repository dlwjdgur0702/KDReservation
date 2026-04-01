package com.team_tree.urmole.interfaces.dto.request.seat;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SeatLockDTO {
    private Long scheduleId;
    private Long sectionId;
    private Long seatId;
    private Long userId;
    private Long expiresAt;
}
