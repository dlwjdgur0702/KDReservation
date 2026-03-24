package com.team_tree.urmole.infrastructure.redis.service;

import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.team_tree.urmole.global.error.exception.RedisRuntimeException;
import com.team_tree.urmole.infrastructure.websocket.dto.Message;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@Service
@RequiredArgsConstructor
public class RedisPublisher {

    private final RedisTemplate<String, String> redisTemplate;
    private final ObjectMapper objectMapper;

    public void publish(String channel, Message message) {
        if (channel == null || channel.isEmpty() || message == null) {
            throw RedisRuntimeException.REDIS_PUBLISH_ERROR();
        }

        try {
            // Message 객체를 JSON 문자열로 변환
            String jsonMessage = objectMapper.writeValueAsString(message);
            log.info("Redis로 전송: {}", jsonMessage);
            redisTemplate.convertAndSend(channel, jsonMessage);
        } catch (Exception e) {
            log.error("Redis 메시지 변환 실패", e);
            throw RedisRuntimeException.REDIS_PUBLISH_ERROR();
        }
    }
}