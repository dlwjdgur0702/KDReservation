package com.team_tree.urmole.infrastructure.redis.service;

import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Service;

import com.team_tree.urmole.global.error.exception.RedisRuntimeException;
import com.team_tree.urmole.infrastructure.websocket.dto.Message;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class RedisPublisher {
    
    private final RedisTemplate<String, Object> redisObjectTemplate;

    public void publish(String channel, Message message) {
        if (channel == null || channel.isEmpty() || message == null) {
            throw RedisRuntimeException.REDIS_PUBLISH_ERROR();
        }

        redisObjectTemplate.convertAndSend(channel, message);
    }
}