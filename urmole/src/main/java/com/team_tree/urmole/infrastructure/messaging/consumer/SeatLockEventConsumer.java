package com.team_tree.urmole.infrastructure.messaging.consumer;

import com.team_tree.urmole.infrastructure.messaging.message.SeatLockEventMessage;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.messaging.handler.annotation.Header;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.stereotype.Component;

@Component
@Slf4j
public class SeatLockEventConsumer {

    @KafkaListener(
        topics = "seat-lock-events",
        groupId = "seat-lock-consumer-group",
        containerFactory = "kafkaListenerContainerFactory"
    )
    public void handleSeatLockEvent(
        @Payload SeatLockEventMessage event,
        @Header(value = "kafka_receivedPartitionId", required = false) Integer partition,
        @Header(value = "kafka_offset", required = false) Long offset
    ) {
        log.info("[Kafka] Consumed seat lock event: partition={}, offset={}, type={}, seatId={}, userId={}",
            partition, offset, event.getEventType(), event.getSeatId(), event.getUserId());

        // TODO: Future enhancement - Save event to database for audit trail
        // TODO: Future enhancement - Implement event-driven notifications
        // TODO: Future enhancement - Analytics and monitoring integration
    }
}
