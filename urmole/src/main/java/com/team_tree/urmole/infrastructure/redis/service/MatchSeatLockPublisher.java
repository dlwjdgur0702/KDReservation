package com.team_tree.urmole.infrastructure.redis.service;

import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.team_tree.urmole.application.service.seat.MatchSeatLockService;
import com.team_tree.urmole.global.error.exception.RedisRuntimeException;
import com.team_tree.urmole.infrastructure.websocket.dto.ScheduleSeatMessage;

import lombok.RequiredArgsConstructor;
import lombok.extern.log4j.Log4j2;

@Log4j2
@Service
@RequiredArgsConstructor
public class MatchSeatLockPublisher {
    private final RedisTemplate<String, String> redisTemplate;
    private final MatchSeatLockService matchSeatLockService;
    private final ObjectMapper objectMapper;

    public void lock(ScheduleSeatMessage message) {
        if (message == null) {throw RedisRuntimeException.REDIS_PUBLISH_ERROR();}
        if (message.getScheduleId() == null || message.getSeatId() == null || message.getUserId() == null || message.getSectionId() == null) {throw RedisRuntimeException.REDIS_PUBLISH_ERROR();}
        // Redis Pub/Sub 채널 (내부용)
        String redisChannel = "seat-lock:" + message.getScheduleId() + ":" + message.getSectionId();

        try {
            // 락 획득 시도
            boolean acquired = matchSeatLockService.acquireLock(message);

            // 성공 여부를 메시지에 포함하여 전송
            ScheduleSeatMessage responseMessage = ScheduleSeatMessage.builder()
                    .scheduleId(message.getScheduleId())
                    .sectionId(message.getSectionId())
                    .seatId(message.getSeatId())
                    .userId(message.getUserId())
                    .locked(acquired)  // 락 성공 여부
                    .build();

            String jsonMessage = objectMapper.writeValueAsString(responseMessage);
            log.info("Redis Pub/Sub으로 전송: channel={}, locked={}, message={}", redisChannel, acquired, jsonMessage);
            redisTemplate.convertAndSend(redisChannel, jsonMessage);
        } catch (Exception e) {
            log.error("Redis 메시지 변환 실패", e);
            throw RedisRuntimeException.REDIS_PUBLISH_ERROR();
        }
    }
}
