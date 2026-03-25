package com.team_tree.urmole.infrastructure.redis.service;

import org.springframework.beans.factory.annotation.Qualifier;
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
public class MatchSeatLockPublisher {
    private final RedisTemplate<String, String> redisTemplate;
    private final MatchSeatLockService matchSeatLockService;
    private final ObjectMapper objectMapper;

    public MatchSeatLockPublisher(
            @Qualifier("redisTemplate") RedisTemplate<String, String> redisTemplate,
            MatchSeatLockService matchSeatLockService,
            ObjectMapper objectMapper) {
        this.redisTemplate = redisTemplate;
        this.matchSeatLockService = matchSeatLockService;
        this.objectMapper = objectMapper;
    }

    public void lock(ScheduleSeatMessage message) {
        if (message == null) {throw RedisRuntimeException.REDIS_PUBLISH_ERROR();}
        if (message.getScheduleId() == null || message.getSeatId() == null || message.getUserId() == null) {throw RedisRuntimeException.REDIS_PUBLISH_ERROR();} 
        String channel = "stadium/" + message.getScheduleId() + "/seat/lock";

        try {
            if (!matchSeatLockService.acquireLock(message)) { throw RedisRuntimeException.REDIS_PUBLISH_ERROR(); }
            String jsonMessage = objectMapper.writeValueAsString(message);
            log.info("Redis로 전송: {}", jsonMessage);
            redisTemplate.convertAndSend(channel, jsonMessage);
        } catch (Exception e) {
            log.error("Redis 메시지 변환 실패", e);
            throw RedisRuntimeException.REDIS_PUBLISH_ERROR();
        }
    }
}
