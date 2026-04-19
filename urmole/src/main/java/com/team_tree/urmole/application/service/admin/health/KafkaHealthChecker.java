package com.team_tree.urmole.application.service.admin.health;

import java.util.concurrent.CompletableFuture;
import java.util.concurrent.ExecutionException;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.TimeoutException;

import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.kafka.support.SendResult;
import org.springframework.stereotype.Component;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@Component
@RequiredArgsConstructor
public class KafkaHealthChecker implements ServiceHealthChecker {

    private final KafkaTemplate<String, Object> kafkaTemplate;
    private static final String HEALTH_CHECK_TOPIC = "health-check-topic";
    private static final long TIMEOUT_SECONDS = 5;

    // @Autowired(required = false)
    // public KafkaHealthChecker(KafkaTemplate<String, Object> kafkaTemplate) {
    //     this.kafkaTemplate = kafkaTemplate;
    // }

    @Override
    public String getName() {
        return "kafka";
    }

    @Override
    public HealthCheckResult check() {
        long startTime = System.currentTimeMillis();

        // If KafkaTemplate is not available, return DOWN
        if (kafkaTemplate == null) {
            long latency = System.currentTimeMillis() - startTime;
            log.warn("KafkaTemplate is not configured");
            return HealthCheckResult.down(latency, "KafkaTemplate is not configured");
        }

        try {
            // Try to send a test message to check Kafka connectivity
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
        } catch (TimeoutException e) {
            long latency = System.currentTimeMillis() - startTime;
            return HealthCheckResult.down(latency, "Kafka check timeout after " + TIMEOUT_SECONDS + "s");
        } catch (RuntimeException e) {
            long latency = System.currentTimeMillis() - startTime;
            return HealthCheckResult.down(latency, e.getMessage());
        } catch (ExecutionException e) {
            long latency = System.currentTimeMillis() - startTime;
            return HealthCheckResult.down(latency, "Unexpected error: " + e.getMessage());
        }
    }
}
