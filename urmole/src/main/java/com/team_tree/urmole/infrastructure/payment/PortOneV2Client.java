package com.team_tree.urmole.infrastructure.payment;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.http.*;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestTemplate;

import java.util.Map;

@Slf4j
@Component
@RequiredArgsConstructor
public class PortOneV2Client {

    private final RestTemplate restTemplate;
    @Qualifier("portoneV2Secret")
    private final String v2Secret;

    private static final String API_URL = "https://api.portone.io/payments/%s/cancel";

    public void cancelPayment(String paymentId, String reason) {
        String url = String.format(API_URL, paymentId);
        log.info("포트원 V2 결제 취소 시도 - URL: {}, paymentId: {}", url, paymentId);
        
        HttpHeaders headers = new HttpHeaders();
        headers.set("Authorization", "PortOne " + v2Secret);
        headers.setContentType(MediaType.APPLICATION_JSON);

        Map<String, String> body = Map.of("reason", reason);
        HttpEntity<Map<String, String>> entity = new HttpEntity<>(body, headers);

        try {
            ResponseEntity<String> response = restTemplate.postForEntity(url, entity, String.class);
            if (response.getStatusCode().is2xxSuccessful()) {
                log.info("포트원 V2 결제 취소 성공: {}", paymentId);
            } else {
                log.error("포트원 취소 API 응답 실패 - 상태코드: {}, 응답본문: {}", response.getStatusCode(), response.getBody());
                throw new RuntimeException("포트원 취소 API 응답 오류: " + response.getStatusCode());
            }
        } catch (Exception e) {
            log.error("포트원 V2 결제 취소 요청 중 에러: {}", e.getMessage());
            throw new RuntimeException("결제 대행사(PG) 환불 요청 실패: " + e.getMessage());
        }
    }
}
