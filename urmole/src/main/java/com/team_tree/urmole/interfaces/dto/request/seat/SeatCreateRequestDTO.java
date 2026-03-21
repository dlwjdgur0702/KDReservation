package com.team_tree.urmole.interfaces.dto.request.seat;

import java.util.List;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class SeatCreateRequestDTO {

    private Long sectionId;    // 구역 ID
    private String rowName;   // 'K' 같은 열 이름
    private Integer seatCount; // 생성할 좌석 개수
    private List<Integer> aislePositions; // 예: [5, 6] (통로로 설정할 칸의 순번)
    
}
