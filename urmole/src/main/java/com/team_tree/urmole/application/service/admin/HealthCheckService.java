package com.team_tree.urmole.application.service.admin;

import java.time.LocalDateTime;
import java.util.List;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.ExecutorService;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;

import com.team_tree.urmole.application.service.admin.health.HealthCheckResult;
import com.team_tree.urmole.application.service.admin.health.ServiceHealthChecker;
import com.team_tree.urmole.interfaces.dto.response.health.HealthResponse;
import com.team_tree.urmole.interfaces.dto.response.health.ServiceHealthStatus;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

/**
 * Service that aggregates health check results from multiple service health checkers.
 * Uses parallel execution via CompletableFuture and ExecutorService for efficient health checking.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class HealthCheckService {

    private final List<ServiceHealthChecker> healthCheckers;
    private final ExecutorService executorService;

    /**
     * Checks the health of all registered services in parallel.
     *
     * @return HealthResponse containing overall status and individual service statuses
     */
    public HealthResponse checkAll() {
        log.debug("Starting health check for {} services", healthCheckers.size());

        // Execute all health checks in parallel
        List<CompletableFuture<ServiceHealthStatus>> futures = healthCheckers.stream()
                .map(checker -> CompletableFuture.supplyAsync(
                        () -> checkService(checker),
                        executorService
                ))
                .toList();

        // Wait for all checks to complete and collect results
        List<ServiceHealthStatus> serviceStatuses = futures.stream()
                .map(CompletableFuture::join)
                .collect(Collectors.toList());

        // Determine overall health status
        String overallStatus = determineOverallStatus(serviceStatuses);

        log.debug("Health check completed with overall status: {}", overallStatus);

        return HealthResponse.builder()
                .status(overallStatus)
                .timestamp(LocalDateTime.now())
                .services(serviceStatuses)
                .build();
    }

    /**
     * Checks a single service and returns its health status.
     *
     * @param checker the service health checker to execute
     * @return ServiceHealthStatus with the check result
     */
    private ServiceHealthStatus checkService(ServiceHealthChecker checker) {
        try {
            HealthCheckResult result = checker.check();
            log.debug("Service {} health check: status={}, latency={}ms",
                    checker.getName(), result.status(), result.latencyMs());

            return ServiceHealthStatus.builder()
                    .name(checker.getName())
                    .status(result.status())
                    .latencyMs(result.latencyMs())
                    .error(result.error())
                    .build();
        } catch (Exception e) {
            log.warn("Health check failed for service {}: {}",
                    checker.getName(), e.getMessage());
            return ServiceHealthStatus.builder()
                    .name(checker.getName())
                    .status(HealthCheckResult.STATUS_DOWN)
                    .latencyMs(0L)
                    .error(e.getMessage())
                    .build();
        }
    }

    /**
     * Determines the overall health status based on individual service statuses.
     * Overall status is HEALTHY only if all services are UP.
     *
     * @param serviceStatuses list of individual service statuses
     * @return "HEALTHY" if all services are UP, "UNHEALTHY" otherwise
     */
    private String determineOverallStatus(List<ServiceHealthStatus> serviceStatuses) {
        boolean allHealthy = serviceStatuses.stream()
                .allMatch(status -> HealthCheckResult.STATUS_UP.equals(status.getStatus()));

        return allHealthy ? "HEALTHY" : "UNHEALTHY";
    }
}
