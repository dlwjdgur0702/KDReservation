package com.team_tree.urmole.infrastructure.messaging.producer;

import com.team_tree.urmole.infrastructure.messaging.message.SeatLockEventMessage;
import java.time.LocalDateTime;
import java.util.UUID;
import java.util.concurrent.CompletableFuture;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.kafka.support.SendResult;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
@Slf4j
public class SeatLockEventProducer {

    private final KafkaTemplate<String, Object> kafkaTemplate;
    private static final String TOPIC = "seat-lock-events";

    public CompletableFuture<SendResult<String, Object>> sendSeatLockEvent(
            String eventType,
            Long userId,
            Long scheduleId,
            Long seatId,
            Long sectionId,
            String clientIp
    ) {
        SeatLockEventMessage message = SeatLockEventMessage.builder()
                .eventId(UUID.randomUUID().toString())
                .userId(userId)
                .scheduleId(scheduleId)
                .seatId(seatId)
                .sectionId(sectionId)
                .eventType(eventType)
                .timestamp(LocalDateTime.now())
                .clientIp(clientIp)
                .build();

        log.info("[Kafka] Sending seat lock event: type={}, seatId={}, userId={}", eventType, seatId, userId);

        return kafkaTemplate.send(TOPIC, seatId.toString(), message);
    }
}
