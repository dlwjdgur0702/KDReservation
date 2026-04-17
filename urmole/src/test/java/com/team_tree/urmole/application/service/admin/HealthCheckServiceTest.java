package com.team_tree.urmole.application.service.admin;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

import java.util.List;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;

import com.team_tree.urmole.application.service.admin.health.HealthCheckResult;
import com.team_tree.urmole.application.service.admin.health.ServiceHealthChecker;
import com.team_tree.urmole.interfaces.dto.response.health.HealthResponse;

@DisplayName("HealthCheckService Unit Tests")
class HealthCheckServiceTest {

    private List<ServiceHealthChecker> mockCheckers;
    private ExecutorService executorService;
    private HealthCheckService healthCheckService;

    @BeforeEach
    void setUp() {
        executorService = Executors.newFixedThreadPool(10);
    }

    @AfterEach
    void tearDown() {
        if (executorService != null) {
            executorService.shutdown();
        }
    }

    @Nested
    @DisplayName("checkAll() method")
    class CheckAllTests {

        @Test
        @DisplayName("returns HEALTHY status when all services are UP")
        void checkAll_allServicesUp_returnsHealthy() {
            // Arrange
            ServiceHealthChecker checker1 = mock(ServiceHealthChecker.class);
            ServiceHealthChecker checker2 = mock(ServiceHealthChecker.class);
            ServiceHealthChecker checker3 = mock(ServiceHealthChecker.class);

            when(checker1.getName()).thenReturn("database");
            when(checker1.check()).thenReturn(HealthCheckResult.up(5));

            when(checker2.getName()).thenReturn("redis");
            when(checker2.check()).thenReturn(HealthCheckResult.up(2));

            when(checker3.getName()).thenReturn("kafka");
            when(checker3.check()).thenReturn(HealthCheckResult.up(10));

            mockCheckers = List.of(checker1, checker2, checker3);
            healthCheckService = new HealthCheckService(mockCheckers, executorService);

            // Act
            HealthResponse response = healthCheckService.checkAll();

            // Assert
            assertThat(response.getStatus()).isEqualTo("HEALTHY");
            assertThat(response.getServices()).hasSize(3);
            assertThat(response.getServices()).allMatch(s -> "UP".equals(s.getStatus()));
            assertThat(response.getTimestamp()).isNotNull();
        }

        @Test
        @DisplayName("returns UNHEALTHY status when any service is DOWN")
        void checkAll_anyServiceDown_returnsUnhealthy() {
            // Arrange
            ServiceHealthChecker checker1 = mock(ServiceHealthChecker.class);
            ServiceHealthChecker checker2 = mock(ServiceHealthChecker.class);
            ServiceHealthChecker checker3 = mock(ServiceHealthChecker.class);

            when(checker1.getName()).thenReturn("database");
            when(checker1.check()).thenReturn(HealthCheckResult.up(5));

            when(checker2.getName()).thenReturn("redis");
            when(checker2.check()).thenReturn(HealthCheckResult.down(2, "Connection refused"));

            when(checker3.getName()).thenReturn("kafka");
            when(checker3.check()).thenReturn(HealthCheckResult.up(10));

            mockCheckers = List.of(checker1, checker2, checker3);
            healthCheckService = new HealthCheckService(mockCheckers, executorService);

            // Act
            HealthResponse response = healthCheckService.checkAll();

            // Assert
            assertThat(response.getStatus()).isEqualTo("UNHEALTHY");
            assertThat(response.getServices()).hasSize(3);
            assertThat(response.getServices()).anyMatch(s -> "DOWN".equals(s.getStatus()));
            assertThat(response.getTimestamp()).isNotNull();
        }

        @Test
        @DisplayName("returns UNHEALTHY status when all services are DOWN")
        void checkAll_allServicesDown_returnsUnhealthy() {
            // Arrange
            ServiceHealthChecker checker1 = mock(ServiceHealthChecker.class);
            ServiceHealthChecker checker2 = mock(ServiceHealthChecker.class);

            when(checker1.getName()).thenReturn("database");
            when(checker1.check()).thenReturn(HealthCheckResult.down(100, "Connection timeout"));

            when(checker2.getName()).thenReturn("redis");
            when(checker2.check()).thenReturn(HealthCheckResult.down(50, "Service unavailable"));

            mockCheckers = List.of(checker1, checker2);
            healthCheckService = new HealthCheckService(mockCheckers, executorService);

            // Act
            HealthResponse response = healthCheckService.checkAll();

            // Assert
            assertThat(response.getStatus()).isEqualTo("UNHEALTHY");
            assertThat(response.getServices()).hasSize(2);
            assertThat(response.getServices()).allMatch(s -> "DOWN".equals(s.getStatus()));
        }

        @Test
        @DisplayName("returns HEALTHY status with empty checker list")
        void checkAll_emptyCheckers_returnsHealthy() {
            // Arrange
            mockCheckers = List.of();
            healthCheckService = new HealthCheckService(mockCheckers, executorService);

            // Act
            HealthResponse response = healthCheckService.checkAll();

            // Assert
            assertThat(response.getStatus()).isEqualTo("HEALTHY");
            assertThat(response.getServices()).isEmpty();
            assertThat(response.getTimestamp()).isNotNull();
        }

        @Test
        @DisplayName("includes service name and latency in response")
        void checkAll_includesServiceNameAndLatency() {
            // Arrange
            ServiceHealthChecker checker = mock(ServiceHealthChecker.class);
            when(checker.getName()).thenReturn("database");
            when(checker.check()).thenReturn(HealthCheckResult.up(42));

            mockCheckers = List.of(checker);
            healthCheckService = new HealthCheckService(mockCheckers, executorService);

            // Act
            HealthResponse response = healthCheckService.checkAll();

            // Assert
            assertThat(response.getServices()).hasSize(1);
            var serviceStatus = response.getServices().get(0);
            assertThat(serviceStatus.getName()).isEqualTo("database");
            assertThat(serviceStatus.getLatencyMs()).isEqualTo(42);
            assertThat(serviceStatus.getStatus()).isEqualTo("UP");
            assertThat(serviceStatus.getError()).isNull();
        }

        @Test
        @DisplayName("includes error message when service is DOWN")
        void checkAll_serviceDown_includesErrorMessage() {
            // Arrange
            ServiceHealthChecker checker = mock(ServiceHealthChecker.class);
            when(checker.getName()).thenReturn("redis");
            when(checker.check()).thenReturn(HealthCheckResult.down(15, "Connection refused"));

            mockCheckers = List.of(checker);
            healthCheckService = new HealthCheckService(mockCheckers, executorService);

            // Act
            HealthResponse response = healthCheckService.checkAll();

            // Assert
            assertThat(response.getServices()).hasSize(1);
            var serviceStatus = response.getServices().get(0);
            assertThat(serviceStatus.getName()).isEqualTo("redis");
            assertThat(serviceStatus.getStatus()).isEqualTo("DOWN");
            assertThat(serviceStatus.getLatencyMs()).isEqualTo(15);
            assertThat(serviceStatus.getError()).isEqualTo("Connection refused");
        }

        @Test
        @DisplayName("executes health checks in parallel using ExecutorService")
        void checkAll_executesChecksInParallel() throws InterruptedException {
            // Arrange
            ServiceHealthChecker slowChecker = mock(ServiceHealthChecker.class);
            ServiceHealthChecker fastChecker = mock(ServiceHealthChecker.class);

            when(slowChecker.getName()).thenReturn("slow-service");
            when(slowChecker.check()).thenAnswer(invocation -> {
                Thread.sleep(100);
                return HealthCheckResult.up(100);
            });

            when(fastChecker.getName()).thenReturn("fast-service");
            when(fastChecker.check()).thenReturn(HealthCheckResult.up(5));

            mockCheckers = List.of(slowChecker, fastChecker);
            healthCheckService = new HealthCheckService(mockCheckers, executorService);

            long startTime = System.currentTimeMillis();

            // Act
            HealthResponse response = healthCheckService.checkAll();

            long duration = System.currentTimeMillis() - startTime;

            // Assert - parallel execution should be faster than sequential (100ms + 5ms)
            assertThat(duration).isLessThan(150);
            assertThat(response.getStatus()).isEqualTo("HEALTHY");
            assertThat(response.getServices()).hasSize(2);
        }
    }
}
