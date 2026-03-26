package com.team_tree.urmole.interfaces.websocket;

import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.PathVariable;

import com.team_tree.urmole.infrastructure.redis.service.MatchSeatLockPublisher;
import com.team_tree.urmole.infrastructure.websocket.dto.ScheduleSeatMessage;

import lombok.RequiredArgsConstructor;

@Controller
@RequiredArgsConstructor
public class MatchSeatLockController {
    private final MatchSeatLockPublisher matchSeatLockPublisher;

    @MessageMapping("/{userId}/schedules/{scheduleId}/sections/{sectionId}/lock/{seatId}")
    public void sendMessageChat(@PathVariable Long userId, @PathVariable Long scheduleId, @PathVariable Long sectionId, @PathVariable Long seatId) {
        ScheduleSeatMessage ms = ScheduleSeatMessage.builder()
                .scheduleId(scheduleId)
                .sectionId(sectionId)
                .seatId(seatId)
                .userId(userId)
                .build();
        matchSeatLockPublisher.lock(ms);
    }
}
