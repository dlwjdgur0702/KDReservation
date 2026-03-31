package com.team_tree.urmole.infrastructure.redis.service;

import org.springframework.data.redis.connection.Message;
import org.springframework.data.redis.connection.MessageListener;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.team_tree.urmole.infrastructure.websocket.dto.ScheduleSeatMessage;

import lombok.RequiredArgsConstructor;
import lombok.extern.log4j.Log4j2;

@Log4j2
@Service
@RequiredArgsConstructor
public class MatchSeatLockSubscriber implements MessageListener {
    private final ObjectMapper objectMapper;

    private final SimpMessagingTemplate messagingTemplate;

    @Override
    public void onMessage(Message message, byte[] pattern) {
        try {
            // byte[]를 먼저 String으로 변환한 후 JSON 파싱
            String jsonMessage = new String(message.getBody());
            ScheduleSeatMessage matchSeat = objectMapper.readValue(jsonMessage, ScheduleSeatMessage.class);
            log.debug("오브젝트 변환: {}", matchSeat);
            log.info("Redis에서 받은 메시지, WebSocket으로 전송: {}", jsonMessage);

            // 프론트엔드와 일치하는 채널명으로 전송
            String websocketChannel = "/topic/stadium/" + matchSeat.getScheduleId() + "/section/" + matchSeat.getSectionId();
            messagingTemplate.convertAndSend(websocketChannel, jsonMessage);
        } catch (Exception e) {
            log.error("onMessage of Subscriber: {}", e.getMessage(), e);
        }
    }
}
