package com.team_tree.urmole.application.service.admin.health;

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
