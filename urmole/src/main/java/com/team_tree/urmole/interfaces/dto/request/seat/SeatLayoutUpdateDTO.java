package com.team_tree.urmole.interfaces.dto.request.seat;

import java.util.List;

import com.team_tree.urmole.domain.seat.model.SeatType;

import lombok.Data;
import lombok.NoArgsConstructor;


@Data
@NoArgsConstructor
public class SeatLayoutUpdateDTO {
    
    private Long sectionId;
    private String rowName;
    private List<SeatUnitInfo> seats;

    @Data
    @NoArgsConstructor
    public static class SeatUnitInfo {
        private Long seatId;      // 대상 좌석 ID
        private SeatType seatType; // 변경할 타입 (REGULAR, AISLE 등)
    }
}
