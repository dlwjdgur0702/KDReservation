package com.team_tree.urmole.interfaces.websocket;

import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.stereotype.Controller;

import com.team_tree.urmole.infrastructure.redis.service.RedisPublisher;
import com.team_tree.urmole.infrastructure.websocket.dto.Message;

import lombok.RequiredArgsConstructor;

@Controller
@RequiredArgsConstructor
public class MessageController {
    private final RedisPublisher redisPublisher;

    @MessageMapping("/test")
    public void sendMessageTest(Message message) {
        redisPublisher.publish("test", message);
    }

    @MessageMapping("/chat")
    public void sendMessageChat(Message message) {
        redisPublisher.publish("test", message);
    }
}
