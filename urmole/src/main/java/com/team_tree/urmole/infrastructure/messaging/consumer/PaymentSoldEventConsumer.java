package com.team_tree.urmole.infrastructure.messaging.consumer;

import com.team_tree.urmole.global.error.exception.KafkaRuntimeException;
import com.team_tree.urmole.infrastructure.messaging.message.PaymentSoldEventMessage;
import com.team_tree.urmole.infrastructure.websocket.dto.SeatSoldMessage;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.kafka.support.KafkaHeaders;
import org.springframework.messaging.handler.annotation.Header;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
@Slf4j
public class PaymentSoldEventConsumer {

    private final SimpMessagingTemplate messagingTemplate;

    @KafkaListener(
        topics = "payment-sold-events",
        groupId = "payment-sold-consumer-group",
        containerFactory = "kafkaListenerContainerFactory"
    )
    public void handlePaymentSoldEvent(
            @Payload PaymentSoldEventMessage event,
            @Header(KafkaHeaders.RECEIVED_PARTITION) int partition,
            @Header(KafkaHeaders.OFFSET) long offset
    ) {
        try {
            if (event == null) {
                log.error("[Kafka] Received null payment sold event from partition={}, offset={}",
                    partition, offset);
                throw KafkaRuntimeException.KAFKA_RECEIVE_ERROR();
            }

            log.info("[Kafka] Consumed payment sold event: partition={}, offset={}, seatId={}, scheduleId={}",
                partition, offset, event.getSeatId(), event.getScheduleId());

            // WebSocket으로 브로드캐스트
            SeatSoldMessage message = SeatSoldMessage.builder()
                .scheduleId(event.getScheduleId())
                .sectionId(event.getSectionId())
                .seatId(event.getSeatId())
                .status("reserved")
                .build();

            messagingTemplate.convertAndSend(
                "/topic/stadium/" + event.getScheduleId() + "/section/" + event.getSectionId(),
                message
            );

            log.info("[WebSocket] Broadcasted seat sold: scheduleId={}, seatId={}",
                event.getScheduleId(), event.getSeatId());

        } catch (Exception e) {
            log.error("[Kafka] Error processing payment sold event from partition={}, offset={}",
                partition, offset, e);
            throw KafkaRuntimeException.KAFKA_RECEIVE_ERROR();
        }
    }
}
