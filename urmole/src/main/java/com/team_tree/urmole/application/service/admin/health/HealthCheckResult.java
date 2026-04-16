package com.team_tree.urmole.application.service.admin.health;

/**
 * Result of a health check operation.
 * @param status "UP" if service is healthy, "DOWN" otherwise
 * @param latencyMs time taken for the health check in milliseconds
 * @param error error message if status is "DOWN", null otherwise
 */
public record HealthCheckResult(String status, long latencyMs, String error) {

    /** Status value indicating the service is healthy */
    public static final String STATUS_UP = "UP";

    /** Status value indicating the service is unhealthy */
    public static final String STATUS_DOWN = "DOWN";

    /**
     * Creates a health check result indicating the service is UP.
     *
     * @param latencyMs time taken for the health check in milliseconds
     * @return a HealthCheckResult with status UP and no error message
     */
    public static HealthCheckResult up(long latencyMs) {
        return new HealthCheckResult(STATUS_UP, latencyMs, null);
    }

    /**
     * Creates a health check result indicating the service is DOWN.
     *
     * @param error error message describing why the service is down
     * @return a HealthCheckResult with status DOWN, zero latency, and the provided error
     * @throws IllegalArgumentException if error is null or blank
     */
    public static HealthCheckResult down(String error) {
        if (error == null || error.isBlank()) {
            throw new IllegalArgumentException("Error message cannot be null or blank for DOWN status");
        }
        return new HealthCheckResult(STATUS_DOWN, 0, error);
    }

    /**
     * Creates a health check result indicating the service is DOWN with latency.
     *
     * @param latencyMs time taken for the health check in milliseconds
     * @param error error message describing why the service is down
     * @return a HealthCheckResult with status DOWN and the provided error
     * @throws IllegalArgumentException if error is null or blank
     */
    public static HealthCheckResult down(long latencyMs, String error) {
        if (error == null || error.isBlank()) {
            throw new IllegalArgumentException("Error message cannot be null or blank for DOWN status");
        }
        return new HealthCheckResult(STATUS_DOWN, latencyMs, error);
    }
}
