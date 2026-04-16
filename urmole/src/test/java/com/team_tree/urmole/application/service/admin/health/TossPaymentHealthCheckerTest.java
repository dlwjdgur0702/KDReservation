package com.team_tree.urmole.application.service.admin.health;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.client.RestTemplate;

@ExtendWith(MockitoExtension.class)
class TossPaymentHealthCheckerTest {

    @Mock
    private RestTemplate restTemplate;

    private TossPaymentHealthChecker checker;

    @BeforeEach
    void setUp() {
        checker = new TossPaymentHealthChecker(restTemplate);
    }

    @Test
    void check_returnsUp_whenTossApiResponds() {
        // Arrange
        when(restTemplate.getForEntity(any(String.class), eq(String.class)))
            .thenReturn(new ResponseEntity<>("OK", HttpStatus.OK));

        // Act
        HealthCheckResult result = checker.check();

        // Assert
        assertThat(result.status()).isEqualTo("UP");
        assertThat(result.error()).isNull();
        assertThat(result.latencyMs()).isGreaterThanOrEqualTo(0);
    }

    @Test
    void check_returnsDown_whenTossApiFails() {
        // Arrange
        when(restTemplate.getForEntity(any(String.class), eq(String.class)))
            .thenThrow(new RuntimeException("Connection refused"));

        // Act
        HealthCheckResult result = checker.check();

        // Assert
        assertThat(result.status()).isEqualTo("DOWN");
        assertThat(result.error()).contains("Connection refused");
    }

    @Test
    void getName_returnsTossPayment() {
        // Act
        String name = checker.getName();

        // Assert
        assertThat(name).isEqualTo("tossPayment");
    }
}
