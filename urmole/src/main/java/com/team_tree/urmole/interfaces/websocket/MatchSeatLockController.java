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
    public void sendMessageChat(@DestinationVariable("userId") Long userId, @DestinationVariable("scheduleId") Long scheduleId, @DestinationVariable("sectionId") Long sectionId, @DestinationVariable("seatId") Long seatId) {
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
    

    // /**
    //  * 클라이언트가 특정 섹션을 구독할 때 호출됨
    //  * 해당 섹션의 현재 모든 락 상태를 반환
    //  *
    //  * @param scheduleId 스케줄 ID
    //  * @param sectionId 섹션 ID
    //  * @return 해당 섹션의 모든 락 목록
    //  */
    // @SubscribeMapping("/stadium/{scheduleId}/section/{sectionId}")
    // public List<ScheduleSeatMessage> handleSubscription(
    //         @DestinationVariable("scheduleId") Long scheduleId,
    //         @DestinationVariable("sectionId") Long sectionId) {

    //     log.info("New subscription to scheduleId:{}, sectionId:{}", scheduleId, sectionId);

    //     // 해당 섹션의 전체 락 조회 및 반환
    //     List<ScheduleSeatMessage> locks = matchSeatLockService.getLocksBySection(scheduleId, sectionId);

    //     log.info("Sending {} locks to new subscriber", locks.size());

    //     return locks;
    // }
    
    private String getClientIp() {
        // TODO: Extract actual client IP from WebSocket session
        return "unknown";
    }
}
