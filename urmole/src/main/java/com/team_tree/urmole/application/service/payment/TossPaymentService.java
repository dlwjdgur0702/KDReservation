package com.team_tree.urmole.application.service.payment;

import com.team_tree.urmole.infrastructure.persistence.config.TossConfig;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.HashMap;
import java.util.Map;

@Slf4j
@Service
@RequiredArgsConstructor
public class TossPaymentService {
    private final TossConfig tossConfig;
    private final RestTemplate restTemplate;

    public void approvePayment(String paymentKey, String orderId, Long amount) {
        String url = "https://api.tosspayments.com/v1/payments/confirm";
        
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        headers.set("Authorization", "Basic " + tossConfig.getEncodedSecretKey());

        Map<String, Object> body = new HashMap<>();
        body.put("paymentKey", paymentKey);
        body.put("orderId", orderId);
        body.put("amount", amount);

        HttpEntity<Map<String, Object>> request = new HttpEntity<>(body, headers);
        
        try {
            log.info("토스 승인 요청 시작: orderId={}, amount={}", orderId, amount);
            ResponseEntity<String> response = restTemplate.postForEntity(url, request, String.class);
            log.info("토스 승인 성공: {}", response.getBody());
        } catch (org.springframework.web.client.HttpClientErrorException e) {
            log.error("토스 승인 API 상세 응답 (Client Error): {}", e.getResponseBodyAsString());
            throw new RuntimeException("토스 결제 승인 실패: " + e.getResponseBodyAsString());
        } catch (Exception e) {
            log.error("토스 승인 API 호출 실패: {}", e.getMessage());
            throw new RuntimeException("토스 결제 승인 실패: " + e.getMessage());
        }
    }

    public void cancelPayment(String paymentKey, String cancelReason, int cancelAmount) {
        String url = String.format("https://api.tosspayments.com/v1/payments/%s/cancel", paymentKey);
        
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        headers.set("Authorization", "Basic " + tossConfig.getEncodedSecretKey());

        Map<String, Object> body = new HashMap<>();
        body.put("cancelReason", cancelReason);
        body.put("cancelAmount", cancelAmount);

        HttpEntity<Map<String, Object>> request = new HttpEntity<>(body, headers);
        try {
            restTemplate.postForObject(url, request, String.class);
        } catch (org.springframework.web.client.HttpClientErrorException e) {
            log.error("토스 취소 API 상세 응답: {}", e.getResponseBodyAsString());
            throw new RuntimeException("토스 결제 취소 실패: " + e.getResponseBodyAsString());
        } catch (Exception e) {
            log.error("토스 취소 API 호출 실패: {}", e.getMessage());
            throw new RuntimeException("토스 결제 취소 실패: " + e.getMessage());
        }
    }
}
