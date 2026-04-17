package com.team_tree.urmole.application.service.admin.health;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;

import com.team_tree.urmole.application.service.admin.health.SpringHealthChecker;

class SpringHealthCheckerTest {

    private final SpringHealthChecker checker = new SpringHealthChecker();

    @Test
    void getName_returnsSpring() {
        // Act
        String name = checker.getName();

        // Assert
        assertThat(name).isEqualTo("spring");
    }

    @Test
    void check_returnsUp_whenApplicationIsRunning() {
        // Act
        HealthCheckResult result = checker.check();

        // Assert
        assertThat(result.status()).isEqualTo("UP");
        assertThat(result.error()).isNull();
        assertThat(result.latencyMs()).isGreaterThanOrEqualTo(0);
        assertThat(result.latencyMs()).isLessThan(100);
    }
}
