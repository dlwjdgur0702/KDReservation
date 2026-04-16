package com.team_tree.urmole.application.service.admin.health;

/**
 * Service health checker contract.
 * Each implementation should check a specific service and return its status.
 */
public interface ServiceHealthChecker {
    String getName();

    /**
     * Check the service health.
     * @return HealthCheckResult with status, latency in milliseconds, and error message (if any)
     */
    HealthCheckResult check();
}
