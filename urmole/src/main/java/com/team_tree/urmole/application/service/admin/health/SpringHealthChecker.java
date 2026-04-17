package com.team_tree.urmole.application.service.admin.health;

import org.springframework.stereotype.Component;

import lombok.extern.slf4j.Slf4j;

/**
 * Health checker for Spring Boot application itself.
 * Always returns UP since the application is running when this checker is called.
 */
@Slf4j
@Component
public class SpringHealthChecker implements ServiceHealthChecker {

    @Override
    public String getName() {
        return "spring";
    }

    @Override
    public HealthCheckResult check() {
        long startTime = System.currentTimeMillis();

        // If this code is executing, the Spring application is up and running
        long latency = System.currentTimeMillis() - startTime;
        log.debug("Spring application health check completed in {}ms", latency);

        return HealthCheckResult.up(latency);
    }
}
