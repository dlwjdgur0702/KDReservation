package com.team_tree.urmole.application.service.admin.health;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

import java.util.concurrent.CompletableFuture;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.kafka.support.SendResult;

@ExtendWith(MockitoExtension.class)
class KafkaHealthCheckerTest {

    private KafkaHealthChecker checker;

    @Test
    void check_returnsDown_whenKafkaTemplateIsNull() {
        // Arrange - create checker with null KafkaTemplate
        checker = new KafkaHealthChecker(null);

        // Act
        HealthCheckResult result = checker.check();

        // Assert
        assertThat(result.status()).isEqualTo("DOWN");
        assertThat(result.error()).contains("KafkaTemplate is not configured");
    }

    @Test
    void check_returnsUp_whenKafkaIsConnected() throws Exception {
        // Arrange
        @SuppressWarnings("unchecked")
        KafkaTemplate<String, Object> kafkaTemplate = mock(KafkaTemplate.class);
        @SuppressWarnings("unchecked")
        SendResult<String, Object> sendResult = mock(SendResult.class);
        CompletableFuture<SendResult<String, Object>> future = CompletableFuture.completedFuture(sendResult);
        when(kafkaTemplate.send(anyString(), anyString())).thenReturn(future);

        checker = new KafkaHealthChecker(kafkaTemplate);

        // Act
        HealthCheckResult result = checker.check();

        // Assert
        assertThat(result.status()).isEqualTo("UP");
        assertThat(result.error()).isNull();
        assertThat(result.latencyMs()).isGreaterThanOrEqualTo(0);
    }

    @Test
    void check_returnsDown_whenKafkaConnectionFails() throws Exception {
        // Arrange
        @SuppressWarnings("unchecked")
        KafkaTemplate<String, Object> kafkaTemplate = mock(KafkaTemplate.class);
        CompletableFuture<SendResult<String, Object>> future = new CompletableFuture<>();
        future.completeExceptionally(new RuntimeException("Connection refused"));
        when(kafkaTemplate.send(anyString(), anyString())).thenReturn(future);

        checker = new KafkaHealthChecker(kafkaTemplate);

        // Act
        HealthCheckResult result = checker.check();

        // Assert
        assertThat(result.status()).isEqualTo("DOWN");
        assertThat(result.error()).contains("Connection refused");
    }

    @Test
    void check_returnsDown_whenKafkaTimesOut() throws Exception {
        // Arrange
        @SuppressWarnings("unchecked")
        KafkaTemplate<String, Object> kafkaTemplate = mock(KafkaTemplate.class);
        CompletableFuture<SendResult<String, Object>> future = new CompletableFuture<>();
        // Do not complete the future to simulate timeout
        when(kafkaTemplate.send(anyString(), anyString())).thenReturn(future);

        checker = new KafkaHealthChecker(kafkaTemplate);

        // Act
        HealthCheckResult result = checker.check();

        // Assert
        assertThat(result.status()).isEqualTo("DOWN");
        assertThat(result.error()).contains("timeout");
    }

    @Test
    void getName_returnsKafka() {
        // Arrange
        checker = new KafkaHealthChecker(null);

        // Act
        String name = checker.getName();

        // Assert
        assertThat(name).isEqualTo("kafka");
    }
}
