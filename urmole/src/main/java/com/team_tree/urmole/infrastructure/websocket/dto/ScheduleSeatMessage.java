package com.team_tree.urmole.infrastructure.websocket.dto;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class ScheduleSeatMessage {
    private Long scheduleId;
    private Long sectionId;
    private Long seatId;
    private Long userId;
    private Boolean locked;  // 락 성공 여부 (null인 경우 구버전 호환용)
}
