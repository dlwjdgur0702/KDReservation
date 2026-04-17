package com.team_tree.urmole.application.service.admin.health;

import java.sql.Connection;
import java.sql.SQLException;

import javax.sql.DataSource;

import lombok.RequiredArgsConstructor;

import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class DatabaseHealthChecker implements ServiceHealthChecker {

    private final DataSource dataSource;
    private static final int TIMEOUT_SECONDS = 5;

    @Override
    public String getName() {
        return "database";
    }

    @Override
    public HealthCheckResult check() {
        long startTime = System.currentTimeMillis();

        try (Connection connection = dataSource.getConnection()) {
            boolean isValid = connection.isValid(TIMEOUT_SECONDS);
            long latency = System.currentTimeMillis() - startTime;

            if (isValid) {
                return HealthCheckResult.up(latency);
            } else {
                return HealthCheckResult.down(latency, "Database connection validation failed");
            }
        } catch (SQLException e) {
            long latency = System.currentTimeMillis() - startTime;
            return HealthCheckResult.down(latency, e.getMessage());
        }
    }
}
