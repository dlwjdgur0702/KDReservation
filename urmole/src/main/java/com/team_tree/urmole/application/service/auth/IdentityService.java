package com.team_tree.urmole.application.service.auth;

import java.util.Map;

import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import com.team_tree.urmole.domain.user.exception.UsersRuntimeException;
import com.team_tree.urmole.infrastructure.persistence.repository.UsersRepository;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@Service
@RequiredArgsConstructor
public class IdentityService {

    @Qualifier("portoneV2Secret")
    private final String portoneV2Secret;

    private final UsersRepository usersRepository;

    public Map<String, Object> getVerifiedIdentity(String impUid) {
        try {
            RestTemplate restTemplate = new RestTemplate();
            String url = "https://api.portone.io/identity-verifications/" + impUid;

            HttpHeaders headers = new HttpHeaders();
            headers.set("Authorization", "PortOne " + portoneV2Secret);

            HttpEntity<String> entity = new HttpEntity<>(headers);
            ResponseEntity<Object> response = restTemplate.exchange(url, HttpMethod.GET, entity, Object.class);

            log.info("[Identity] API 응답 상태 코드: {}", response.getStatusCode());

            if (response.getStatusCode().is2xxSuccessful() && response.getBody() != null) {
                log.info("[Identity] 본인인증 데이터 조회 성공: {}", impUid);
                Map<String, Object> body = (Map<String, Object>) response.getBody();
                Map<String, Object> verifiedCustomer = (Map<String, Object>) body.get("verifiedCustomer");
                
                log.info("[Identity] verifiedCustomer: {}", verifiedCustomer);

                String name = verifiedCustomer != null ? String.valueOf(verifiedCustomer.get("name")) : null;
                String phone = verifiedCustomer != null ? String.valueOf(verifiedCustomer.get("phoneNumber")) : null;

                // DB 중복 체크 (이름과 전화번호 기준)
                if (name != null && phone != null) {
                    if (usersRepository.existsByNameAndPhone(name, phone)) {
                        log.warn("[Identity] 중복 가입 시도 감지 - Name: {}, Phone: {}", name, phone);
                        throw UsersRuntimeException.USER_ALREADY_EXISTS();
                    }
                }

                Map<String, Object> result = new java.util.HashMap<>();
                result.put("name", name);
                result.put("phone", phone);

                log.info("[Identity] 최종 추출 결과 - Name: {}, Phone: {}", result.get("name"), result.get("phone"));
                
                return result;
            } else {
                log.error("[Identity] 응답 에러 발생 - 상태코드: {}, 바디: {}", response.getStatusCode(), response.getBody());
                throw new RuntimeException("본인인증 데이터 조회 실패: " + response.getStatusCode());
            }
        } catch (RuntimeException e) {
            log.error("[Identity] 본인인증 검증 중 오류 발생: {}", e.getMessage());
            throw new RuntimeException("본인인증 정보를 검증할 수 없습니다.");
        }
    }
}