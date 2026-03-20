package com.team_tree.urmole.application.service.auth;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.team_tree.urmole.domain.auth.exception.AuthErrorCode;
import com.team_tree.urmole.domain.auth.repository.AuthCodeRepository;
import com.team_tree.urmole.global.common.util.AuthCodeGenerator;
import com.team_tree.urmole.global.error.exception.BusinessException;

import lombok.RequiredArgsConstructor;
import lombok.extern.log4j.Log4j2;

/**
 * 인증 코드 관리 Service
 */
@Service
@Log4j2
@RequiredArgsConstructor
public class AuthCodeService {

    private final AuthCodeRepository authCodeRepository;
    private final ObjectMapper objectMapper;

    @Value("${app.auth.code.ttl:300}")
    private long codeTtlSeconds;

    @Value("${app.auth.rate-limit.duration:60}")
    private long rateLimitDuration;

    @Value("${app.auth.max-verify-attempts:5}")
    private long maxVerifyAttempts;

    /**
     * 인증 코드 생성 및 저장
     * @param method 인증 방법 (EMAIL, SMS)
     * @param identifier 식별자 (이메일 또는 전화번호)
     * @return 생성된 인증 코드
     */
    public String generateAndSave(String method, String identifier) {
        // Rate Limiting 확인
        String rateLimitKey = getRateLimitKey(method, identifier);
        long count = authCodeRepository.incrementRateLimit(rateLimitKey, rateLimitDuration);
        if (count > 1) {
            throw new BusinessException(AuthErrorCode.RATE_LIMIT_EXCEEDED);
        }

        // 인증 코드 생성
        String code = AuthCodeGenerator.generate();

        // 인증 코드 정보 저장
        AuthCodeInfo codeInfo = new AuthCodeInfo(code, System.currentTimeMillis(), codeTtlSeconds * 1000);
        String key = getCodeKey(method, identifier);

        try {
            String json = objectMapper.writeValueAsString(codeInfo);
            authCodeRepository.save(key, json, codeTtlSeconds);
            log.info("인증 코드 저장: method={}, identifier={}, ttl={}s", method, maskIdentifier(identifier), codeTtlSeconds);
        } catch (JsonProcessingException e) {
            log.error("인증 코드 저장 실패", e);
            throw new RuntimeException("인증 코드 저장에 실패했습니다.", e);
        }

        return code;
    }

    /**
     * 인증 코드 검증
     * @param method 인증 방법 (EMAIL, SMS)
     * @param identifier 식별자 (이메일 또는 전화번호)
     * @param inputCode 입력한 인증 코드
     * @return 검증 성공 시 true
     */
    public boolean verify(String method, String identifier, String inputCode) {
        String key = getCodeKey(method, identifier);
        String json = authCodeRepository.find(key);

        if (json == null) {
            throw new BusinessException(AuthErrorCode.CODE_EXPIRED);
        }

        try {
            AuthCodeInfo codeInfo = objectMapper.readValue(json, AuthCodeInfo.class);

            // 시도 횟수 확인
            String attemptsKey = getAttemptsKey(method, identifier);
            long attempts = authCodeRepository.incrementAttempts(attemptsKey);
            if (attempts > maxVerifyAttempts) {
                authCodeRepository.delete(key);
                authCodeRepository.delete(attemptsKey);
                throw new BusinessException(AuthErrorCode.MAX_VERIFY_ATTEMPTS_EXCEEDED);
            }

            // 코드 일치 확인
            if (!codeInfo.code().equals(inputCode)) {
                log.warn("인증 코드 불일치: method={}, identifier={}, attempt={}/{}",
                    method, maskIdentifier(identifier), attempts, maxVerifyAttempts);
                throw new BusinessException(AuthErrorCode.CODE_MISMATCH);
            }

            // 검증 성공 - 코드 삭제
            authCodeRepository.delete(key);
            authCodeRepository.delete(attemptsKey);
            log.info("인증 코드 검증 성공: method={}, identifier={}", method, maskIdentifier(identifier));
            return true;

        } catch (JsonProcessingException e) {
            log.error("인증 코드 검증 실패", e);
            throw new RuntimeException("인증 코드 검증에 실패했습니다.", e);
        }
    }

    /**
     * 인증 코드 무효화
     * @param method 인증 방법 (EMAIL, SMS)
     * @param identifier 식별자 (이메일 또는 전화번호)
     */
    public void invalidate(String method, String identifier) {
        String key = getCodeKey(method, identifier);
        authCodeRepository.delete(key);
        log.info("인증 코드 무효화: method={}, identifier={}", method, maskIdentifier(identifier));
    }

    /**
     * Rate Limiting 초기화
     * @param method 인증 방법 (EMAIL, SMS)
     * @param identifier 식별자 (이메일 또는 전화번호)
     */
    public void resetRateLimit(String method, String identifier) {
        String rateLimitKey = getRateLimitKey(method, identifier);
        authCodeRepository.delete(rateLimitKey);
    }

    // Private Methods

    private String getCodeKey(String method, String identifier) {
        return String.format("auth:code:%s:%s", method.toLowerCase(), identifier);
    }

    private String getAttemptsKey(String method, String identifier) {
        return String.format("auth:attempts:%s:%s", method.toLowerCase(), identifier);
    }

    private String getRateLimitKey(String method, String identifier) {
        return String.format("rate:limit:%s:%s:%d", method.toLowerCase(), identifier, System.currentTimeMillis() / 1000 / 60);
    }

    private String maskIdentifier(String identifier) {
        if (identifier.contains("@")) {
            // 이메일 마스킹: admin@example.com -> a***@example.com
            int atIndex = identifier.indexOf("@");
            String prefix = identifier.substring(0, 1);
            String domain = identifier.substring(atIndex);
            return prefix + "***" + domain;
        } else {
            // 전화번호 마스킹: 01012345678 -> 010****5678
            if (identifier.length() >= 8) {
                return identifier.substring(0, 3) + "****" + identifier.substring(7);
            }
            return "***";
        }
    }

    /**
     * 인증 코드 정보 (Redis Value)
     */
    private record AuthCodeInfo(
        String code,
        long createdAt,
        long ttlMs
    ) {}
}
