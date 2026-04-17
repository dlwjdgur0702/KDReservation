package com.team_tree.urmole.application.service.admin.health;

import static org.assertj.core.api.Assertions.assertThat;

import java.sql.Connection;
import java.sql.SQLException;

import javax.sql.DataSource;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class DatabaseHealthCheckerTest {

    @Mock
    private DataSource dataSource;

    @Mock
    private Connection connection;

    private DatabaseHealthChecker checker;

    @BeforeEach
    void setUp() {
        checker = new DatabaseHealthChecker(dataSource);
    }

    @Test
    void check_returnsUp_whenDatabaseIsConnected() throws SQLException {
        // Arrange
        when(dataSource.getConnection()).thenReturn(connection);
        when(connection.isValid(5)).thenReturn(true);

        // Act
        HealthCheckResult result = checker.check();

        // Assert
        assertThat(result.status()).isEqualTo("UP");
        assertThat(result.error()).isNull();
        assertThat(result.latencyMs()).isGreaterThanOrEqualTo(0);
    }

    @Test
    void check_returnsDown_whenDatabaseConnectionFails() throws SQLException {
        // Arrange
        when(dataSource.getConnection()).thenThrow(new SQLException("Connection refused"));

        // Act
        HealthCheckResult result = checker.check();

        // Assert
        assertThat(result.status()).isEqualTo("DOWN");
        assertThat(result.error()).contains("Connection refused");
    }
}
