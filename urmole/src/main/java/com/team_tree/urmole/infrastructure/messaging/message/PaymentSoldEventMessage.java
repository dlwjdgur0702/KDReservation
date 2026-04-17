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
public class PaymentSoldEventMessage {
    private String eventId;
    private Long reservationId;
    private Long scheduleId;
    private Long sectionId;
    private Long seatId;
    private String eventType;  // "SOLD"
    private LocalDateTime timestamp;
}
