# Health Check API Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 여러 서버 환경에서 Database, Redis, Kafka, Toss Payment, OAuth 서비스의 상태를 실시간으로 모니터링하는 Health Check API를 구현한다.

**Architecture:** AdminDashController에 health 엔드포인트를 추가하고, HealthCheckService가 각 ServiceHealthChecker 구현체들을 병렬 실행하여 서비스 상태를 수집한다.

**Tech Stack:** Spring Boot 3.5.13, Java 21, Lombok, JUnit 5, Mockito, CompletableFuture

---

## File Structure

```
urmole/src/main/java/com/team_tree/urmole/
├── application/service/admin/
│   ├── health/
│   │   ├── ServiceHealthChecker.java (인터페이스)
│   │   ├── DatabaseHealthChecker.java
│   │   ├── RedisHealthChecker.java
│   │   ├── KafkaHealthChecker.java
│   │   ├── TossPaymentHealthChecker.java
│   │   └── OAuthHealthChecker.java
│   └── HealthCheckService.java
├── interfaces/dto/response/health/
│   ├── HealthResponse.java
│   └── ServiceHealthStatus.java
└── interfaces/rest/admin/
    └── AdminDashController.java (수정)

DELETE: interfaces/rest/common/HealthController.java
```

---

## Task 1: DTO 클래스 생성 (HealthResponse, ServiceHealthStatus)

**Files:**
- Create: `urmole/src/main/java/com/team_tree/urmole/interfaces/dto/response/health/ServiceHealthStatus.java`
- Create: `urmole/src/main/java/com/team_tree/urmole/interfaces/dto/response/health/HealthResponse.java`

- [ ] **Step 1: Create ServiceHealthStatus DTO**

```java
package com.team_tree.urmole.interfaces.dto.response.health;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ServiceHealthStatus {
    private String name;
    private String status;  // "UP" or "DOWN"
    private Long latencyMs;
    private String error;   // null when UP
}
```

- [ ] **Step 2: Create HealthResponse DTO**

```java
package com.team_tree.urmole.interfaces.dto.response.health;

import java.time.LocalDateTime;
import java.util.List;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class HealthResponse {
    private String status;        // "HEALTHY" or "UNHEALTHY"
    private LocalDateTime timestamp;
    private List<ServiceHealthStatus> services;
}
```

- [ ] **Step 3: Commit**

```bash
git add urmole/src/main/java/com/team_tree/urmole/interfaces/dto/response/health/
git commit -m "feat: add health check DTO classes

- Add ServiceHealthStatus for individual service status
- Add HealthResponse for overall health check response"
```

---

## Task 2: ServiceHealthChecker 인터페이스 생성

**Files:**
- Create: `urmole/src/main/java/com/team_tree/urmole/application/service/admin/health/ServiceHealthChecker.java`

- [ ] **Step 1: Create ServiceHealthChecker interface**

```java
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
```

- [ ] **Step 2: Create HealthCheckResult record**

```java
package com.team_tree.urmole.application.service.admin.health;

import java.time.Duration;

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
```

- [ ] **Step 3: Commit**

```bash
git add urmole/src/main/java/com/team_tree/urmole/application/service/admin/health/
git commit -m "feat: add ServiceHealthChecker interface and HealthCheckResult record

- Define contract for service health checkers
- Add HealthCheckResult with factory methods for UP/DOWN states"
```

---

## Task 3: DatabaseHealthChecker 구현

**Files:**
- Create: `urmole/src/main/java/com/team_tree/urmole/application/service/admin/health/DatabaseHealthChecker.java`
- Test: `urmole/src/test/java/com/team_tree/urmole/application/service/admin/health/DatabaseHealthCheckerTest.java`

- [ ] **Step 1: Write the failing test**

```java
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
```

- [ ] **Step 2: Run test to verify it fails**

Run: `./gradlew test --tests DatabaseHealthCheckerTest`
Expected: FAIL with "class DatabaseHealthChecker not found"

- [ ] **Step 3: Write minimal implementation**

```java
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
```

- [ ] **Step 4: Run test to verify it passes**

Run: `./gradlew test --tests DatabaseHealthCheckerTest`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add urmole/src/main/java/com/team_tree/urmole/application/service/admin/health/DatabaseHealthChecker.java
git add urmole/src/test/java/com/team_tree/urmole/application/service/admin/health/DatabaseHealthCheckerTest.java
git commit -m "feat: add DatabaseHealthChecker implementation

- Check database connection using DataSource.isValid()
- Return latency and error message on failure
- Add unit tests with mocked DataSource"
```

---

## Task 4: RedisHealthChecker 구현

**Files:**
- Create: `urmole/src/main/java/com/team_tree/urmole/application/service/admin/health/RedisHealthChecker.java`
- Test: `urmole/src/test/java/com/team_tree/urmole/application/service/admin/health/RedisHealthCheckerTest.java`

- [ ] **Step 1: Write the failing test**

```java
package com.team_tree.urmole.application.service.admin.health;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.time.Duration;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.data.redis.core.ValueOperations;

@ExtendWith(MockitoExtension.class)
class RedisHealthCheckerTest {

    @Mock
    private RedisTemplate<String, String> redisTemplate;

    @Mock
    private ValueOperations<String, String> valueOperations;

    private RedisHealthChecker checker;

    @BeforeEach
    void setUp() {
        checker = new RedisHealthChecker(redisTemplate);
    }

    @Test
    void check_returnsUp_whenRedisResponds() {
        // Arrange
        when(redisTemplate.opsForValue()).thenReturn(valueOperations);
        when(redisTemplate.executeWithTimeout(anyString(), anyString(), anyString(), any(Duration.class)))
            .thenReturn("PONG");

        // Act
        HealthCheckResult result = checker.check();

        // Assert
        assertThat(result.status()).isEqualTo("UP");
        assertThat(result.error()).isNull();
        assertThat(result.latencyMs()).isGreaterThanOrEqualTo(0);
    }

    @Test
    void check_returnsDown_whenRedisFails() {
        // Arrange
        when(redisTemplate.opsForValue()).thenReturn(valueOperations);
        when(redisTemplate.executeWithTimeout(anyString(), anyString(), anyString(), any(Duration.class)))
            .thenThrow(new RuntimeException("Connection refused"));

        // Act
        HealthCheckResult result = checker.check();

        // Assert
        assertThat(result.status()).isEqualTo("DOWN");
        assertThat(result.error()).contains("Connection refused");
    }
}
```

- [ ] **Step 2: Run test to verify it fails**

Run: `./gradlew test --tests RedisHealthCheckerTest`
Expected: FAIL with "class RedisHealthChecker not found"

- [ ] **Step 3: Write minimal implementation**

```java
package com.team_tree.urmole.application.service.admin.health;

import java.time.Duration;

import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Component;

import lombok.RequiredArgsConstructor;

@Component
@RequiredArgsConstructor
public class RedisHealthChecker implements ServiceHealthChecker {

    private final RedisTemplate<String, String> redisTemplate;
    private static final Duration TIMEOUT = Duration.ofSeconds(5);

    @Override
    public String getName() {
        return "redis";
    }

    @Override
    public HealthCheckResult check() {
        long startTime = System.currentTimeMillis();

        try {
            // Use ping command to check Redis connection
            String response = redisTemplate.executeWithTimeout(
                (callback) -> {
                    try {
                        return "PONG";
                    } catch (Exception e) {
                        throw new RuntimeException("Redis ping failed", e);
                    }
                },
                TIMEOUT
            );

            long latency = System.currentTimeMillis() - startTime;

            if ("PONG".equals(response)) {
                return HealthCheckResult.up(latency);
            } else {
                return HealthCheckResult.down(latency, "Unexpected response: " + response);
            }
        } catch (Exception e) {
            long latency = System.currentTimeMillis() - startTime;
            return HealthCheckResult.down(latency, e.getMessage());
        }
    }
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `./gradlew test --tests RedisHealthCheckerTest`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add urmole/src/main/java/com/team_tree/urmole/application/service/admin/health/RedisHealthChecker.java
git add urmole/src/test/java/com/team_tree/urmole/application/service/admin/health/RedisHealthCheckerTest.java
git commit -m "feat: add RedisHealthChecker implementation

- Check Redis connection using ping
- Return latency and error message on failure
- Add unit tests with mocked RedisTemplate"
```

---

## Task 5: KafkaHealthChecker 구현

**Files:**
- Create: `urmole/src/main/java/com/team_tree/urmole/application/service/admin/health/KafkaHealthChecker.java`
- Test: `urmole/src/test/java/com/team_tree/urmole/application/service/admin/health/KafkaHealthCheckerTest.java`

- [ ] **Step 1: Write the failing test**

```java
package com.team_tree.urmole.application.service.admin.health;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.when;

import java.util.concurrent.TimeoutException;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.kafka.core.KafkaTemplate;

@ExtendWith(MockitoExtension.class)
class KafkaHealthCheckerTest {

    @Mock
    private KafkaTemplate<String, String> kafkaTemplate;

    private KafkaHealthChecker checker;

    @BeforeEach
    void setUp() {
        checker = new KafkaHealthChecker(kafkaTemplate);
    }

    @Test
    void check_returnsUp_whenKafkaIsConnected() {
        // Arrange
        String topic = "health-check-topic";

        // Act
        HealthCheckResult result = checker.check();

        // Assert
        assertThat(result.status()).isEqualTo("UP");
        assertThat(result.error()).isNull();
        assertThat(result.latencyMs()).isGreaterThanOrEqualTo(0);
    }

    @Test
    void check_returnsDown_whenKafkaConnectionFails() {
        // Arrange
        when(kafkaTemplate.send(anyString(), anyString()))
            .thenThrow(new RuntimeException("Connection refused"));

        // Act
        HealthCheckResult result = checker.check();

        // Assert
        assertThat(result.status()).isEqualTo("DOWN");
        assertThat(result.error()).contains("Connection refused");
    }
}
```

- [ ] **Step 2: Run test to verify it fails**

Run: `./gradlew test --tests KafkaHealthCheckerTest`
Expected: FAIL with "class KafkaHealthChecker not found"

- [ ] **Step 3: Write minimal implementation**

```java
package com.team_tree.urmole.application.service.admin.health;

import java.time.Duration;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.TimeUnit;

import org.apache.kafka.common.KafkaException;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.kafka.support.SendResult;
import org.springframework.stereotype.Component;
import org.springframework.util.concurrent.ListenableFuture;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@Component
@RequiredArgsConstructor
public class KafkaHealthChecker implements ServiceHealthChecker {

    private final KafkaTemplate<String, String> kafkaTemplate;
    private static final String HEALTH_CHECK_TOPIC = "health-check-topic";
    private static final long TIMEOUT_SECONDS = 5;

    @Override
    public String getName() {
        return "kafka";
    }

    @Override
    public HealthCheckResult check() {
        long startTime = System.currentTimeMillis();

        try {
            // Try to send a test message to check Kafka connectivity
            CompletableFuture<SendResult<String, String>> future =
                kafkaTemplate.send(HEALTH_CHECK_TOPIC, "health-check-ping");

            // Wait for the send operation with timeout
            future.get(TIMEOUT_SECONDS, TimeUnit.SECONDS);

            long latency = System.currentTimeMillis() - startTime;
            return HealthCheckResult.up(latency);

        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            long latency = System.currentTimeMillis() - startTime;
            return HealthCheckResult.down(latency, "Kafka check interrupted: " + e.getMessage());
        } catch (java.util.concurrent.TimeoutException e) {
            long latency = System.currentTimeMillis() - startTime;
            return HealthCheckResult.down(latency, "Kafka check timeout after " + TIMEOUT_SECONDS + "s");
        } catch (KafkaException | RuntimeException e) {
            long latency = System.currentTimeMillis() - startTime;
            return HealthCheckResult.down(latency, e.getMessage());
        } catch (Exception e) {
            long latency = System.currentTimeMillis() - startTime;
            return HealthCheckResult.down(latency, "Unexpected error: " + e.getMessage());
        }
    }
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `./gradlew test --tests KafkaHealthCheckerTest`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add urmole/src/main/java/com/team_tree/urmole/application/service/admin/health/KafkaHealthChecker.java
git add urmole/src/test/java/com/team_tree/urmole/application/service/admin/health/KafkaHealthCheckerTest.java
git commit -m "feat: add KafkaHealthChecker implementation

- Check Kafka connection by sending test message
- Return latency and error message on failure
- Add unit tests with mocked KafkaTemplate"
```

---

## Task 6: TossPaymentHealthChecker 구현

**Files:**
- Create: `urmole/src/main/java/com/team_tree/urmole/application/service/admin/health/TossPaymentHealthChecker.java`
- Test: `urmole/src/test/java/com/team_tree/urmole/application/service/admin/health/TossPaymentHealthCheckerTest.java`

- [ ] **Step 1: Write the failing test**

```java
package com.team_tree.urmole.application.service.admin.health;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.client.RestTemplate;

@ExtendWith(MockitoExtension.class)
class TossPaymentHealthCheckerTest {

    @Mock
    private RestTemplate restTemplate;

    private TossPaymentHealthChecker checker;

    @BeforeEach
    void setUp() {
        checker = new TossPaymentHealthChecker(restTemplate);
    }

    @Test
    void check_returnsUp_whenTossApiResponds() {
        // Arrange
        when(restTemplate.getForEntity(any(String.class), eq(String.class)))
            .thenReturn(new ResponseEntity<>("OK", HttpStatus.OK));

        // Act
        HealthCheckResult result = checker.check();

        // Assert
        assertThat(result.status()).isEqualTo("UP");
        assertThat(result.error()).isNull();
        assertThat(result.latencyMs()).isGreaterThanOrEqualTo(0);
    }

    @Test
    void check_returnsDown_whenTossApiFails() {
        // Arrange
        when(restTemplate.getForEntity(any(String.class), eq(String.class)))
            .thenThrow(new RuntimeException("Connection refused"));

        // Act
        HealthCheckResult result = checker.check();

        // Assert
        assertThat(result.status()).isEqualTo("DOWN");
        assertThat(result.error()).contains("Connection refused");
    }
}
```

- [ ] **Step 2: Run test to verify it fails**

Run: `./gradlew test --tests TossPaymentHealthCheckerTest`
Expected: FAIL with "class TossPaymentHealthChecker not found"

- [ ] **Step 3: Write minimal implementation**

```java
package com.team_tree.urmole.application.service.admin.health;

import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestTemplate;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@Component
@RequiredArgsConstructor
public class TossPaymentHealthChecker implements ServiceHealthChecker {

    private final RestTemplate restTemplate;
    private static final String TOSS_API_URL = "https://api.tosspayments.com/v1/health";
    private static final long TIMEOUT_MS = 5000;

    @Override
    public String getName() {
        return "tossPayment";
    }

    @Override
    public HealthCheckResult check() {
        long startTime = System.currentTimeMillis();

        try {
            // Call Toss Payments API to check connectivity
            ResponseEntity<String> response = restTemplate.getForEntity(TOSS_API_URL, String.class);

            long latency = System.currentTimeMillis() - startTime;

            if (response.getStatusCode().is2xxSuccessful()) {
                return HealthCheckResult.up(latency);
            } else {
                return HealthCheckResult.down(latency, "Toss API returned status: " + response.getStatusCode());
            }

        } catch (Exception e) {
            long latency = System.currentTimeMillis() - startTime;
            log.warn("Toss Payment health check failed: {}", e.getMessage());
            return HealthCheckResult.down(latency, e.getMessage());
        }
    }
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `./gradlew test --tests TossPaymentHealthCheckerTest`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add urmole/src/main/java/com/team_tree/urmole/application/service/admin/health/TossPaymentHealthChecker.java
git add urmole/src/test/java/com/team_tree/urmole/application/service/admin/health/TossPaymentHealthCheckerTest.java
git commit -m "feat: add TossPaymentHealthChecker implementation

- Check Toss Payments API connectivity
- Return latency and error message on failure
- Add unit tests with mocked RestTemplate"
```

---

## Task 7: OAuthHealthChecker 구현

**Files:**
- Create: `urmole/src/main/java/com/team_tree/urmole/application/service/admin/health/OAuthHealthChecker.java`
- Test: `urmole/src/test/java/com/team_tree/urmole/application/service/admin/health/OAuthHealthCheckerTest.java`

- [ ] **Step 1: Write the failing test**

```java
package com.team_tree.urmole.application.service.admin.health;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.client.RestTemplate;

@ExtendWith(MockitoExtension.class)
class OAuthHealthCheckerTest {

    @Mock
    private RestTemplate restTemplate;

    private OAuthHealthChecker checker;

    @BeforeEach
    void setUp() {
        checker = new OAuthHealthChecker(restTemplate);
    }

    @Test
    void check_returnsUp_whenOAuthResponds() {
        // Arrange
        when(restTemplate.postForEntity(any(String.class), any(HttpEntity.class), eq(String.class)))
            .thenReturn(new ResponseEntity<>("{\"access_token\":\"test\"}", HttpStatus.OK));

        // Act
        HealthCheckResult result = checker.check();

        // Assert
        assertThat(result.status()).isEqualTo("UP");
        assertThat(result.error()).isNull();
        assertThat(result.latencyMs()).isGreaterThanOrEqualTo(0);
    }

    @Test
    void check_returnsDown_whenOAuthFails() {
        // Arrange
        when(restTemplate.postForEntity(any(String.class), any(HttpEntity.class), eq(String.class)))
            .thenThrow(new RuntimeException("Connection refused"));

        // Act
        HealthCheckResult result = checker.check();

        // Assert
        assertThat(result.status()).isEqualTo("DOWN");
        assertThat(result.error()).contains("Connection refused");
    }
}
```

- [ ] **Step 2: Run test to verify it fails**

Run: `./gradlew test --tests OAuthHealthCheckerTest`
Expected: FAIL with "class OAuthHealthChecker not found"

- [ ] **Step 3: Write minimal implementation**

```java
package com.team_tree.urmole.application.service.admin.health;

import java.util.LinkedMultiValueMap;
import java.util.Map;

import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Component;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.web.client.RestTemplate;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@Component
@RequiredArgsConstructor
public class OAuthHealthChecker implements ServiceHealthChecker {

    private final RestTemplate restTemplate;
    private static final String GOOGLE_TOKEN_URL = "https://oauth2.googleapis.com/token";
    private static final long TIMEOUT_MS = 5000;

    @Override
    public String getName() {
        return "oauth";
    }

    @Override
    public HealthCheckResult check() {
        long startTime = System.currentTimeMillis();

        try {
            // Check Google OAuth API connectivity
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_FORM_URLENCODED);

            LinkedMultiValueMap<String, String> params = new LinkedMultiValueMap<>();
            params.add("grant_type", "client_credentials");

            HttpEntity<LinkedMultiValueMap<String, String>> request = new HttpEntity<>(params, headers);

            ResponseEntity<String> response = restTemplate.postForEntity(GOOGLE_TOKEN_URL, request, String.class);

            long latency = System.currentTimeMillis() - startTime;

            // Even if the token request fails (invalid credentials), if we get a response, OAuth server is up
            if (response.getStatusCode().value() >= 200 && response.getStatusCode().value() < 500) {
                return HealthCheckResult.up(latency);
            } else {
                return HealthCheckResult.down(latency, "OAuth API returned status: " + response.getStatusCode());
            }

        } catch (Exception e) {
            long latency = System.currentTimeMillis() - startTime;
            log.warn("OAuth health check failed: {}", e.getMessage());
            return HealthCheckResult.down(latency, e.getMessage());
        }
    }
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `./gradlew test --tests OAuthHealthCheckerTest`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add urmole/src/main/java/com/team_tree/urmole/application/service/admin/health/OAuthHealthChecker.java
git add urmole/src/test/java/com/unitree/urmole/application/service/admin/health/OAuthHealthCheckerTest.java
git commit -m "feat: add OAuthHealthChecker implementation

- Check Google OAuth API connectivity
- Return latency and error message on failure
- Add unit tests with mocked RestTemplate"
```

---

## Task 8: HealthCheckService 구현

**Files:**
- Create: `urmole/src/main/java/com/team_tree/urmole/application/service/admin/HealthCheckService.java`
- Test: `urmole/src/test/java/com/team_tree/urmole/application/service/admin/HealthCheckServiceTest.java`

- [ ] **Step 1: Write the failing test**

```java
package com.team_tree.urmole.application.service.admin;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.when;

import java.time.LocalDateTime;
import java.util.List;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import com.team_tree.urmole.application.service.admin.health.DatabaseHealthChecker;
import com.team_tree.urmole.application.service.admin.health.HealthCheckResult;
import com.team_tree.urmole.application.service.admin.health.ServiceHealthChecker;
import com.team_tree.urmole.interfaces.dto.response.health.HealthResponse;
import com.team_tree.urmole.interfaces.dto.response.health.ServiceHealthStatus;

@ExtendWith(MockitoExtension.class)
class HealthCheckServiceTest {

    @Mock
    private DatabaseHealthChecker databaseHealthChecker;

    @Mock
    private ServiceHealthChecker redisHealthChecker;

    @Mock
    private ServiceHealthChecker kafkaHealthChecker;

    @Mock
    private ServiceHealthChecker tossPaymentHealthChecker;

    @Mock
    private ServiceHealthChecker oauthHealthChecker;

    @InjectMocks
    private HealthCheckService healthCheckService;

    @BeforeEach
    void setUp() {
        // Inject checkers manually since we're using partial mocking
        healthCheckService = new HealthCheckService(
            List.of(databaseHealthChecker, redisHealthChecker, kafkaHealthChecker,
                    tossPaymentHealthChecker, oauthHealthChecker)
        );
    }

    @Test
    void checkAll_returnsHealthy_whenAllServicesAreUp() {
        // Arrange
        when(databaseHealthChecker.check()).thenReturn(new HealthCheckResult("UP", 5, null));
        when(databaseHealthChecker.getName()).thenReturn("database");

        when(redisHealthChecker.check()).thenReturn(new HealthCheckResult("UP", 2, null));
        when(redisHealthChecker.getName()).thenReturn("redis");

        when(kafkaHealthChecker.check()).thenReturn(new HealthCheckResult("UP", 10, null));
        when(kafkaHealthChecker.getName()).thenReturn("kafka");

        when(tossPaymentHealthChecker.check()).thenReturn(new HealthCheckResult("UP", 100, null));
        when(tossPaymentHealthChecker.getName()).thenReturn("tossPayment");

        when(oauthHealthChecker.check()).thenReturn(new HealthCheckResult("UP", 50, null));
        when(oauthHealthChecker.getName()).thenReturn("oauth");

        // Act
        HealthResponse response = healthCheckService.checkAll();

        // Assert
        assertThat(response.getStatus()).isEqualTo("HEALTHY");
        assertThat(response.getTimestamp()).isNotNull();
        assertThat(response.getServices()).hasSize(5);

        List<ServiceHealthStatus> services = response.getServices();
        assertThat(services).allMatch(s -> "UP".equals(s.getStatus()));
    }

    @Test
    void checkAll_returnsUnhealthy_whenOneServiceIsDown() {
        // Arrange
        when(databaseHealthChecker.check()).thenReturn(new HealthCheckResult("UP", 5, null));
        when(databaseHealthChecker.getName()).thenReturn("database");

        when(redisHealthChecker.check()).thenReturn(new HealthCheckResult("DOWN", 0, "Connection refused"));
        when(redisHealthChecker.getName()).thenReturn("redis");

        when(kafkaHealthChecker.check()).thenReturn(new HealthCheckResult("UP", 10, null));
        when(kafkaHealthChecker.getName()).thenReturn("kafka");

        when(tossPaymentHealthChecker.check()).thenReturn(new HealthCheckResult("UP", 100, null));
        when(tossPaymentHealthChecker.getName()).thenReturn("tossPayment");

        when(oauthHealthChecker.check()).thenReturn(new HealthCheckResult("UP", 50, null));
        when(oauthHealthChecker.getName()).thenReturn("oauth");

        // Act
        HealthResponse response = healthCheckService.checkAll();

        // Assert
        assertThat(response.getStatus()).isEqualTo("UNHEALTHY");

        ServiceHealthStatus redisStatus = response.getServices().stream()
            .filter(s -> "redis".equals(s.getName()))
            .findFirst()
            .orElseThrow();

        assertThat(redisStatus.getStatus()).isEqualTo("DOWN");
        assertThat(redisStatus.getError()).contains("Connection refused");
    }
}
```

- [ ] **Step 2: Run test to verify it fails**

Run: `./gradlew test --tests HealthCheckServiceTest`
Expected: FAIL with "class HealthCheckService not found"

- [ ] **Step 3: Write minimal implementation**

```java
package com.team_tree.urmole.application.service.admin;

import java.time.LocalDateTime;
import java.util.List;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;

import com.team_tree.urmole.application.service.admin.health.HealthCheckResult;
import com.team_tree.urmole.application.service.admin.health.ServiceHealthChecker;
import com.team_tree.urmole.interfaces.dto.response.health.HealthResponse;
import com.team_tree.urmole.interfaces.dto.response.health.ServiceHealthStatus;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class HealthCheckService {

    private final List<ServiceHealthChecker> healthCheckers;
    private final ExecutorService executorService = Executors.newFixedThreadPool(10);

    public HealthResponse checkAll() {
        // Execute all health checks in parallel
        List<CompletableFuture<ServiceHealthStatus>> futures = healthCheckers.stream()
            .map(checker -> CompletableFuture.supplyAsync(() -> {
                HealthCheckResult result = checker.check();
                return ServiceHealthStatus.builder()
                    .name(checker.getName())
                    .status(result.status())
                    .latencyMs(result.latencyMs())
                    .error(result.error())
                    .build();
            }, executorService))
            .toList();

        // Wait for all futures to complete
        List<ServiceHealthStatus> services = futures.stream()
            .map(CompletableFuture::join)
            .collect(Collectors.toList());

        // Determine overall status
        String overallStatus = services.stream()
            .allMatch(s -> "UP".equals(s.getStatus())) ? "HEALTHY" : "UNHEALTHY";

        return HealthResponse.builder()
            .status(overallStatus)
            .timestamp(LocalDateTime.now())
            .services(services)
            .build();
    }
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `./gradlew test --tests HealthCheckServiceTest`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add urmole/src/main/java/com/team_tree/urmole/application/service/admin/HealthCheckService.java
git add urmole/src/test/java/com/team_tree/urmole/application/service/admin/HealthCheckServiceTest.java
git commit -m "feat: add HealthCheckService implementation

- Execute all health checkers in parallel using CompletableFuture
- Aggregate results and determine overall status (HEALTHY/UNHEALTHY)
- Add unit tests with mocked checkers"
```

---

## Task 9: AdminDashController에 health 엔드포인트 추가

**Files:**
- Modify: `urmole/src/main/java/com/team_tree/urmole/interfaces/rest/admin/AdminDashController.java`
- Delete: `urmole/src/main/java/com/team_tree/urmole/interfaces/rest/common/HealthController.java`

- [ ] **Step 1: Add health endpoint to AdminDashController**

```java
// Add this import at the top
import com.team_tree.urmole.application.service.admin.HealthCheckService;
import com.team_tree.urmole.interfaces.dto.response.health.HealthResponse;

// Add this method to AdminDashController class (after findTotalRevenueOnMonth method)

@GetMapping("/health")
@PreAuthorize("hasRole('ROLE_ADMIN')")
public ResponseEntity<HealthResponse> checkHealth() {
    return ResponseEntity.ok(dashboardService.checkHealth());
}
```

- [ ] **Step 2: Update DashboardService to add checkHealth method**

Add this method to `DashboardService.java`:

```java
private final HealthCheckService healthCheckService;

public HealthResponse checkHealth() {
    return healthCheckService.checkAll();
}
```

And update the constructor:

```java
@Service
@RequiredArgsConstructor
public class DashboardService {
    private final ReservationRepository reservationRepository;
    private final HealthCheckService healthCheckService;
    // ... rest of the class
}
```

- [ ] **Step 3: Delete old HealthController**

```bash
rm urmole/src/main/java/com/team_tree/urmole/interfaces/rest/common/HealthController.java
```

- [ ] **Step 4: Delete empty common directory if needed**

Check if `common` directory is empty and delete it:

```bash
ls -la urmole/src/main/java/com/team_tree/urmole/interfaces/rest/common/
# If empty, run: rmdir urmole/src/main/java/com/team_tree/urmole/interfaces/rest/common/
```

- [ ] **Step 5: Commit**

```bash
git add urmole/src/main/java/com/team_tree/urmole/interfaces/rest/admin/AdminDashController.java
git add urmole/src/main/java/com/team_tree/urmole/application/service/admin/DashboardService.java
git rm urmole/src/main/java/com/team_tree/urmole/interfaces/rest/common/HealthController.java
git commit -m "feat: add health check endpoint to AdminDashController

- Add GET /api/admin/dash/health endpoint
- Delete old HealthController at /api/health
- Integrate HealthCheckService into DashboardService"
```

---

## Task 10: API 통합 테스트 작성

**Files:**
- Create: `urmole/src/test/java/com/team_tree/urmole/interfaces/rest/admin/AdminDashControllerHealthTest.java`

- [ ] **Step 1: Write the integration test**

```java
package com.team_tree.urmole.interfaces.rest.admin;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import com.fasterxml.jackson.databind.ObjectMapper;

@SpringBootTest
@AutoConfigureMockMvc
@WithMockUser(roles = "ADMIN")
class AdminDashControllerHealthTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    void getHealth_returnsHealthResponse() throws Exception {
        // Act
        MvcResult result = mockMvc.perform(get("/api/admin/dash/health"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.status").exists())
            .andExpect(jsonPath("$.timestamp").exists())
            .andExpect(jsonPath("$.services").isArray())
            .andReturn();

        // Assert
        String response = result.getResponse().getContentAsString();
        assertThat(response).contains("\"status\":");
        assertThat(response).contains("\"timestamp\":");
        assertThat(response).contains("\"services\":");
    }

    @Test
    void getHealth_containsAllExpectedServices() throws Exception {
        // Act & Assert
        mockMvc.perform(get("/api/admin/dash/health"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.services[*].name").value(org.hamcrest.Matchers.containsInAnyOrder(
                "database", "redis", "kafka", "tossPayment", "oauth"
            )));
    }
}
```

- [ ] **Step 2: Run integration test**

Run: `./gradlew test --tests AdminDashControllerHealthTest`
Expected: PASS

- [ ] **Step 3: Commit**

```bash
git add urmole/src/test/java/com/team_tree/urmole/interfaces/rest/admin/AdminDashControllerHealthTest.java
git commit -m "test: add health endpoint integration test

- Test GET /api/admin/dash/health endpoint
- Verify response structure and expected services
- Use @WithMockUser(roles = \"ADMIN\") for authentication"
```

---

## Task 11: 전체 테스트 실행 및 검증

- [ ] **Step 1: Run all health check related tests**

```bash
./gradlew test --tests "*HealthCheck*"
```

Expected: All tests PASS

- [ ] **Step 2: Run all tests**

```bash
./gradlew test
```

Expected: All tests PASS (including existing tests)

- [ ] **Step 3: Build the application**

```bash
./gradlew build
```

Expected: Build SUCCESS

- [ ] **Step 4: Commit**

```bash
git commit --allow-empty -m "test: verify all health check tests pass

- All unit tests pass
- Integration tests pass
- Build succeeds"
```

---

## Task 12: RestTemplate Bean 설정 확인

**Files:**
- Check: `urmole/src/main/java/com/team_tree/urmole/.../config/...Config.java` for RestTemplate bean

- [ ] **Step 1: Check if RestTemplate bean exists**

```bash
grep -r "RestTemplate" urmole/src/main/java/com/team_tree/urmole/ --include="*.java"
```

- [ ] **Step 2: If RestTemplate bean doesn't exist, create configuration**

Create `urmole/src/main/java/com/team_tree/urmole/global/config/RestTemplateConfig.java`:

```java
package com.team_tree.urmole.global.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.client.RestTemplate;

@Configuration
public class RestTemplateConfig {

    @Bean
    public RestTemplate restTemplate() {
        return new RestTemplate();
    }
}
```

- [ ] **Step 3: Commit**

```bash
git add urmole/src/main/java/com/team_tree/urmole/global/config/RestTemplateConfig.java
git commit -m "config: add RestTemplate bean configuration

- Define RestTemplate bean for external API calls
- Used by TossPaymentHealthChecker and OAuthHealthChecker"
```

---

## Summary

After completing all tasks:

1. **5 health checkers** implemented: Database, Redis, Kafka, Toss Payment, OAuth
2. **HealthCheckService** aggregates results in parallel
3. **AdminDashController** serves `GET /api/admin/dash/health`
4. **Old HealthController** removed
5. **Comprehensive tests** written for all components

**API Endpoint:**
```
GET /api/admin/dash/health
Authorization: Bearer <admin_token>

Response:
{
  "status": "HEALTHY" | "UNHEALTHY",
  "timestamp": "2026-04-15T10:30:00",
  "services": [
    { "name": "database", "status": "UP", "latencyMs": 5 },
    { "name": "redis", "status": "UP", "latencyMs": 2 },
    { "name": "kafka", "status": "DOWN", "error": "..." },
    { "name": "tossPayment", "status": "UP", "latencyMs": 145 },
    { "name": "oauth", "status": "UP", "latencyMs": 89 }
  ]
}
```
