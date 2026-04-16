package com.team_tree.urmole.application.service.admin.health;

/**
 * Result of a health check operation.
 * @param status "UP" if service is healthy, "DOWN" otherwise
 * @param latencyMs time taken for the health check in milliseconds
 * @param error error message if status is "DOWN", null otherwise
 */
public record HealthCheckResult(String status, long latencyMs, String error) {

    public static HealthCheckResult up(long latencyMs) {
        return new HealthCheckResult("UP", latencyMs, null);
    }

    public static HealthCheckResult down(String error) {
        return new HealthCheckResult("DOWN", 0, error);
    }

    public static HealthCheckResult down(long latencyMs, String error) {
        return new HealthCheckResult("DOWN", latencyMs, error);
    }
}
