package com.team_tree.urmole.interfaces.websocket;

import org.springframework.messaging.handler.annotation.DestinationVariable;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.stereotype.Controller;

import com.team_tree.urmole.infrastructure.messaging.message.SeatLockEventType;
import com.team_tree.urmole.infrastructure.messaging.producer.SeatLockEventProducer;
import com.team_tree.urmole.infrastructure.redis.service.MatchSeatLockPublisher;
import com.team_tree.urmole.infrastructure.websocket.dto.ScheduleSeatMessage;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Controller
@RequiredArgsConstructor
@Slf4j
public class MatchSeatLockController {
    private final MatchSeatLockPublisher matchSeatLockPublisher;
    private final SeatLockEventProducer seatLockEventProducer;

    //auth
    // @PreAuthorize("isAuthenticated()")
    @MessageMapping("/{userId}/schedules/{scheduleId}/sections/{sectionId}/lock/{seatId}")
    public void sendMessageChat(@DestinationVariable Long userId, @DestinationVariable Long scheduleId, @DestinationVariable Long sectionId, @DestinationVariable Long seatId) {
        ScheduleSeatMessage ms = ScheduleSeatMessage.builder()
                .scheduleId(scheduleId)
                .sectionId(sectionId)
                .seatId(seatId)
                .userId(userId)
                .build();
        matchSeatLockPublisher.lock(ms);

        // Send Kafka event after successful seat lock
        try {
            seatLockEventProducer.sendSeatLockEvent(
                    SeatLockEventType.LOCK.name(),
                    userId,
                    scheduleId,
                    seatId,
                    sectionId,
                    getClientIp()
            );
        } catch (Exception e) {
            log.error("[Kafka] Failed to send seat lock event for userId={}, scheduleId={}, seatId={}",
                    userId, scheduleId, seatId, e);
            
        }
    }

    private String getClientIp() {
        // TODO: Extract actual client IP from WebSocket session
        return "unknown";
    }
}
