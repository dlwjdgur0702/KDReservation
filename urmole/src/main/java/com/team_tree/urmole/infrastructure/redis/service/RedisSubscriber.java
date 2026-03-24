package com.team_tree.urmole.infrastructure.redis.service;

import org.springframework.data.redis.connection.Message;
import org.springframework.data.redis.connection.MessageListener;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@Service
@RequiredArgsConstructor
public class RedisSubscriber implements MessageListener {

    private final SimpMessagingTemplate messagingTemplate;

    @SuppressWarnings("null")
    @Override
    public void onMessage(Message message, byte[] pattern) {
        try {
            // Redis에서 받은 byte[]를 JSON 문자열로 변환
            String jsonMessage = new String(message.getBody());
            log.info("Redis에서 받은 메시지: {}", jsonMessage);

            // WebSocket 클라이언트에게 전송
            messagingTemplate.convertAndSend("/topic/messages", jsonMessage);
        } catch (Exception e) {
            log.error("메시지 처리 중 오류 발생", e);
        }
    }
}