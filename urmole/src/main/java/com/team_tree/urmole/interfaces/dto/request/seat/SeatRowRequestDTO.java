package com.team_tree.urmole.interfaces.dto.request.seat;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class SeatRowRequestDTO { // 좌석을 한 번에 여러개 추가하기 위한 파일

    private Long sectionId;

    private String rowName;

    private Integer seatCount;

    // TODO: SeatStatus는 Enum으로
    private String status;

}
