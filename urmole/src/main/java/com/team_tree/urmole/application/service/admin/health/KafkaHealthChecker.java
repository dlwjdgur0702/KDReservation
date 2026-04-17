package com.team_tree.urmole.application.service.admin.health;

import java.util.concurrent.CompletableFuture;
import java.util.concurrent.TimeUnit;

import org.springframework.boot.autoconfigure.condition.ConditionalOnBean;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.kafka.support.SendResult;
import org.springframework.stereotype.Component;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@Component
@RequiredArgsConstructor
@ConditionalOnBean(KafkaTemplate.class)
public class KafkaHealthChecker implements ServiceHealthChecker {

    private final KafkaTemplate<String, Object> kafkaTemplate;
    private static final String HEALTH_CHECK_TOPIC = "health-check-topic";
    private static final long TIMEOUT_SECONDS = 5;

    @Override
    public String getName() {
        return "kafka";
    }

    @Override
    public HealthCheckResult check() {
        long startTime = System.currentTimeMillis();

        try {
            // Try to send a test message to check Kafka connectivity
            @SuppressWarnings("unchecked")
            CompletableFuture<SendResult<String, Object>> future =
                (CompletableFuture<SendResult<String, Object>>) kafkaTemplate.send(HEALTH_CHECK_TOPIC, "health-check-ping");

            // Wait for the send operation with timeout
            future.get(TIMEOUT_SECONDS, TimeUnit.SECONDS);

            long latency = System.currentTimeMillis() - startTime;
            return HealthCheckResult.up(latency);

        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            long latency = System.currentTimeMillis() - startTime;
            return HealthCheckResult.down(latency, "Kafka check interrupted: " + e.getMessage());
        } catch (java.util.concurrent.TimeoutException e) {
            long latency = System.currentTimeMillis() - startTime;
            return HealthCheckResult.down(latency, "Kafka check timeout after " + TIMEOUT_SECONDS + "s");
        } catch (RuntimeException e) {
            long latency = System.currentTimeMillis() - startTime;
            return HealthCheckResult.down(latency, e.getMessage());
        } catch (Exception e) {
            long latency = System.currentTimeMillis() - startTime;
            return HealthCheckResult.down(latency, "Unexpected error: " + e.getMessage());
        }
    }
}
