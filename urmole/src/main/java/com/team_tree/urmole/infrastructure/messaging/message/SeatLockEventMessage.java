package com.team_tree.urmole.infrastructure.messaging.message;

import java.time.LocalDateTime;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SeatLockEventMessage {

    private String eventId;
    private Long userId;
    private Long scheduleId;
    private Long seatId;
    private Long sectionId;
    private String eventType; // LOCK, UNLOCK, EXPIRED
    private LocalDateTime timestamp;
    private String clientIp;
}
