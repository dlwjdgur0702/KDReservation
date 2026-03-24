package com.team_tree.urmole.infrastructure.redis.service;

import org.springframework.data.redis.connection.Message;
import org.springframework.data.redis.connection.MessageListener;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

import com.fasterxml.jackson.databind.ObjectMapper;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class RedisSubscriber implements MessageListener {

    private final SimpMessagingTemplate messagingTemplate;
    private final ObjectMapper objectMapper;

    @SuppressWarnings("null")
    @Override
    public void onMessage(Message message, byte[] pattern) {
        // String msg = new String(message.getBody());
        String msg = objectMapper.convertValue(message.getBody(), String.class);
        messagingTemplate.convertAndSend("/topic/messages", msg);
    }
}