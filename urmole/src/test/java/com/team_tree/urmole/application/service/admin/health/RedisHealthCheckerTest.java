package com.team_tree.urmole.application.service.admin.health;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.when;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.redis.connection.RedisConnectionFactory;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.data.redis.connection.RedisConnection;

@ExtendWith(MockitoExtension.class)
class RedisHealthCheckerTest {

    @Mock
    private RedisTemplate<String, String> redisTemplate;

    @Mock
    private RedisConnectionFactory connectionFactory;

    @Mock
    private RedisConnection connection;

    private RedisHealthChecker checker;

    @BeforeEach
    void setUp() {
        checker = new RedisHealthChecker(redisTemplate);
    }

    @Test
    void check_returnsUp_whenRedisResponds() {
        // Arrange
        when(redisTemplate.getConnectionFactory()).thenReturn(connectionFactory);
        when(connectionFactory.getConnection()).thenReturn(connection);
        when(connection.ping()).thenReturn("PONG");

        // Act
        HealthCheckResult result = checker.check();

        // Assert
        assertThat(result.status()).isEqualTo("UP");
        assertThat(result.error()).isNull();
        assertThat(result.latencyMs()).isGreaterThanOrEqualTo(0);
    }

    @Test
    void check_returnsDown_whenRedisFails() {
        // Arrange
        when(redisTemplate.getConnectionFactory()).thenReturn(connectionFactory);
        when(connectionFactory.getConnection()).thenThrow(new RuntimeException("Connection refused"));

        // Act
        HealthCheckResult result = checker.check();

        // Assert
        assertThat(result.status()).isEqualTo("DOWN");
        assertThat(result.error()).contains("Connection refused");
    }
}
