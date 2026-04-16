package com.team_tree.urmole.application.service.admin.health;

import org.springframework.data.redis.connection.RedisConnection;
import org.springframework.data.redis.connection.RedisConnectionFactory;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Component;

import lombok.RequiredArgsConstructor;

@Component
@RequiredArgsConstructor
public class RedisHealthChecker implements ServiceHealthChecker {

    private final RedisTemplate<String, String> redisTemplate;

    @Override
    public String getName() {
        return "redis";
    }

    /**
     * Check Redis health by sending a PING command.
     * Timeout is configured at the RedisConnectionFactory level.
     * @return HealthCheckResult with status and latency
     */
    @Override
    public HealthCheckResult check() {
        long startTime = System.currentTimeMillis();

        try {
            RedisConnectionFactory connectionFactory = redisTemplate.getConnectionFactory();
            if (connectionFactory == null) {
                long latency = System.currentTimeMillis() - startTime;
                return HealthCheckResult.down(latency, "Redis connection factory is not available");
            }

            try (RedisConnection connection = connectionFactory.getConnection()) {
                String response = connection.ping();
                long latency = System.currentTimeMillis() - startTime;

                if ("PONG".equals(response)) {
                    return HealthCheckResult.up(latency);
                } else {
                    return HealthCheckResult.down(latency, "Unexpected response: " + response);
                }
            }
        } catch (Exception e) {
            long latency = System.currentTimeMillis() - startTime;
            return HealthCheckResult.down(latency, e.getMessage());
        }
    }
}
