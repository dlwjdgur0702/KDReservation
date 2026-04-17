package com.team_tree.urmole.infrastructure.messaging.producer;

import com.team_tree.urmole.infrastructure.messaging.message.PaymentSoldEventMessage;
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
public class PaymentSoldEventProducer {

    private final KafkaTemplate<String, Object> kafkaTemplate;
    private static final String TOPIC = "payment-sold-events";

    public CompletableFuture<SendResult<String, Object>> sendPaymentSoldEvent(
            Long reservationId,
            Long scheduleId,
            Long sectionId,
            Long seatId
    ) {
        PaymentSoldEventMessage message = PaymentSoldEventMessage.builder()
            .eventId(UUID.randomUUID().toString())
            .reservationId(reservationId)
            .scheduleId(scheduleId)
            .sectionId(sectionId)
            .seatId(seatId)
            .eventType("SOLD")
            .timestamp(LocalDateTime.now())
            .build();

        log.info("[Kafka] Sending payment sold event: seatId={}, scheduleId={}", seatId, scheduleId);

        return kafkaTemplate.send(TOPIC, seatId.toString(), message);
    }
}
