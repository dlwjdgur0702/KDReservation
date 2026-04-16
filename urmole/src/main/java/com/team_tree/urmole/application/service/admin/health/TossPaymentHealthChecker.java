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
