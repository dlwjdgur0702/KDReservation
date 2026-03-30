package com.team_tree.urmole.infrastructure.messaging.consumer;

import com.team_tree.urmole.global.error.exception.KafkaRuntimeException;
import com.team_tree.urmole.infrastructure.messaging.message.SeatLockEventMessage;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.kafka.support.KafkaHeaders;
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
        @Header(KafkaHeaders.RECEIVED_PARTITION) int partition,
        @Header(KafkaHeaders.OFFSET) long offset
    ) {
        try {
            // Null safety check
            if (event == null) {
                log.error("[Kafka] Received null event from partition={}, offset={}", partition, offset);
                throw KafkaRuntimeException.KAFKA_RECEIVE_ERROR();
            }

            // Event type validation
            if (!isValidEventType(event.getEventType())) {
                log.warn("[Kafka] Invalid event type: {} from partition={}, offset={}",
                    event.getEventType(), partition, offset);
                throw KafkaRuntimeException.KAFKA_RECEIVE_ERROR();
            }

            // Log the valid event
            log.info("[Kafka] Consumed seat lock event: partition={}, offset={}, type={}, seatId={}, userId={}",
                partition, offset, event.getEventType(), event.getSeatId(), event.getUserId());

            // TODO: Future enhancement - Save event to database for audit trail

        } catch (Exception e) {
            log.error("[Kafka] Error processing seat lock event from partition={}, offset={}",
                partition, offset, e);
            throw KafkaRuntimeException.KAFKA_RECEIVE_ERROR();
        }
    }

    private boolean isValidEventType(String eventType) {
        return eventType != null &&
               (eventType.equals("LOCK") || eventType.equals("UNLOCK") || eventType.equals("EXPIRED"));
    }
}
