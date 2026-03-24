package com.team_tree.urmole.interfaces.websocket;

import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.PathVariable;

import com.team_tree.urmole.domain.match.model.MatchSeat;
import com.team_tree.urmole.infrastructure.redis.service.MatchSeatLockPublisher;

import lombok.RequiredArgsConstructor;

@Controller
@RequiredArgsConstructor
public class MatchSeatLockController {
    private final MatchSeatLockPublisher matchSeatLockPublisher;

    @MessageMapping("/{userId}/schedules/{scheduleId}/lock/{seatId}")
    public void sendMessageChat(@PathVariable Long userId, @PathVariable Long scheduleId, @PathVariable Long seatId) {
        MatchSeat ms = MatchSeat.builder()
                .scheduleId(scheduleId)
                .seatId(seatId)
                .userId(userId)
                .build();
        matchSeatLockPublisher.lock(ms);
    }
}
