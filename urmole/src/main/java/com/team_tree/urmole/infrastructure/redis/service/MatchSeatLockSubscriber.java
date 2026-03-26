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
        // message를 object로 변환
        try {
            ScheduleSeatMessage matchSeat = objectMapper.convertValue(message.getBody(), ScheduleSeatMessage.class);
            log.debug("오브젝트 변환: " + matchSeat);

            String jsonMessage = new String(message.getBody());
            log.debug("Redis에서 받은 메시지: " + jsonMessage);

            messagingTemplate.convertAndSend("channel:" + "stadium/" + matchSeat.getScheduleId() + "/section/" + matchSeat.getSectionId(), jsonMessage);
        } catch (Exception e) {
            log.error("onMessage of Subscriber: " + e.getMessage());
        }
    }
}
