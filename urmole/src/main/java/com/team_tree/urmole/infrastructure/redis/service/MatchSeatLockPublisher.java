package com.team_tree.urmole.infrastructure.redis.service;

import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.team_tree.urmole.application.service.seat.MatchSeatLockService;
import com.team_tree.urmole.domain.match.model.MatchSeat;
import com.team_tree.urmole.global.error.exception.RedisRuntimeException;

import lombok.RequiredArgsConstructor;
import lombok.extern.log4j.Log4j2;

@Log4j2
@Service
@RequiredArgsConstructor
public class MatchSeatLockPublisher {
    private final RedisTemplate<String, String> redisTemplate;
    private final MatchSeatLockService matchSeatLockService;
    private final ObjectMapper objectMapper;

    public void lock(MatchSeat matchSeat) {
        if (matchSeat == null) {throw RedisRuntimeException.REDIS_PUBLISH_ERROR();}
        if (matchSeat.getScheduleId() == null || matchSeat.getSeatId() == null || matchSeat.getUserId() == null) {throw RedisRuntimeException.REDIS_PUBLISH_ERROR();} 
        String channel = "stadium/" + matchSeat.getScheduleId() + "/seat/lock";

        try {
            if (!matchSeatLockService.acquireLock(matchSeat)) { throw RedisRuntimeException.REDIS_PUBLISH_ERROR(); }
            String jsonMessage = objectMapper.writeValueAsString(matchSeat);
            log.info("Redis로 전송: {}", jsonMessage);
            redisTemplate.convertAndSend(channel, jsonMessage);
        } catch (Exception e) {
            log.error("Redis 메시지 변환 실패", e);
            throw RedisRuntimeException.REDIS_PUBLISH_ERROR();
        }
    }
}
