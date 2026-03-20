package com.team_tree.urmole.application.service.auth;

import java.util.UUID;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import com.team_tree.urmole.domain.auth.exception.AuthErrorCode;
import com.team_tree.urmole.domain.auth.repository.AuthCodeRepository;
import com.team_tree.urmole.infrastructure.persistence.repository.UsersRepository;
import com.team_tree.urmole.global.common.dto.ResponseDTO;
import com.team_tree.urmole.global.error.exception.BusinessException;
import com.team_tree.urmole.interfaces.dto.request.auth.AdminLoginRequest;
import com.team_tree.urmole.interfaces.dto.request.auth.SendEmailCodeRequest;
import com.team_tree.urmole.interfaces.dto.request.auth.SendSmsCodeRequest;
import com.team_tree.urmole.interfaces.dto.request.auth.VerifyCodeRequest;

import lombok.RequiredArgsConstructor;
import lombok.extern.log4j.Log4j2;

/**
 * 2차 인증 Orchestration Service
 * 이메일/SMS 인증 코드 발송, 검증, 로그인 처리
 */
@Service
@Log4j2
@RequiredArgsConstructor
public class TwoFactorAuthService {

    private final EmailService emailService;
    private final SmsService smsService;
    private final AuthCodeService authCodeService;
    private final AuthCodeRepository authCodeRepository;
    private final UsersRepository usersRepository;

    @Value("${app.auth.temp-token.ttl:600}")
    private long tempTokenTtlSeconds;

    /**
     * 이메일로 인증 코드 발송
     */
    public ResponseDTO<?> sendEmailCode(SendEmailCodeRequest request) {
        String email = request.getEmail();

        // 사용자 존재 확인
        // if (!usersRepository.existsByEmail(email)) {
        //     throw new BusinessException(AuthErrorCode.USER_NOT_FOUND);
        // }

        // 인증 코드 생성 및 저장
        String code = authCodeService.generateAndSave("EMAIL", email);

        // 이메일 발송
        emailService.sendAuthCode(email, code);

        return ResponseDTO.ok("인증 코드를 이메일로 발송했습니다.", new EmailCodeResponse(email, tempTokenTtlSeconds));
    }

    /**
     * SMS로 인증 코드 발송
     */
    public ResponseDTO<?> sendSmsCode(SendSmsCodeRequest request) {
        String phoneNumber = request.getPhoneNumber();

        // 사용자 존재 확인 (전화번호로)
        if (!usersRepository.existsByPhone(phoneNumber)) {
            throw new BusinessException(AuthErrorCode.PHONE_NOT_FOUND);
        }

        // 인증 코드 생성 및 저장
        String code = authCodeService.generateAndSave("SMS", phoneNumber);

        // SMS 발송
        smsService.sendAuthCode(phoneNumber, code);

        return ResponseDTO.ok("인증 코드를 SMS로 발송했습니다.", new SmsCodeResponse(phoneNumber, tempTokenTtlSeconds));
    }

    /**
     * 인증 코드 검증
     */
    public ResponseDTO<?> verifyCode(VerifyCodeRequest request) {
        String method = request.getMethod();

        String identifier;
        if ("EMAIL".equals(method)) {
            identifier = request.getEmail();
        } else if ("SMS".equals(method)) {
            identifier = request.getPhoneNumber();
        } else {
            throw new BusinessException(AuthErrorCode.INVALID_METHOD);
        }

        // 인증 코드 검증
        boolean verified = authCodeService.verify(method, identifier, request.getCode());

        if (verified) {
            // 임시 토큰 생성
            String tempToken = generateTempToken();
            saveTempToken(tempToken, method, identifier);

            return ResponseDTO.ok("인증이 완료되었습니다.", new VerifyCodeResponse(tempToken, method));
        }

        throw new BusinessException(AuthErrorCode.CODE_MISMATCH);
    }

    /**
     * 임시 토큰으로 로그인 (JWT 발급)
     * TODO: JWT 토큰 발급 로직 구현 필요
     */
    public ResponseDTO<?> login(AdminLoginRequest request) {
        String tempToken = request.getTempToken();

        // 임시 토큰 검증
        TempTokenInfo tokenInfo = getTempToken(tempToken);
        if (tokenInfo == null) {
            throw new BusinessException(AuthErrorCode.TEMP_TOKEN_EXPIRED);
        }

        // TODO: JWT 토큰 발급
        // - 사용자 정보 조회
        // - Access Token, Refresh Token 생성
        // - 토큰 저장 (Redis/DB)

        // 임시 토큰 삭제
        deleteTempToken(tempToken);

        log.info("관리자 로그인 성공: method={}, identifier={}", tokenInfo.method(), maskIdentifier(tokenInfo.identifier()));

        return ResponseDTO.ok("로그인이 완료되었습니다.", new LoginResponse(
            "access_token_placeholder",  // TODO: 실제 JWT 토큰
            "refresh_token_placeholder", // TODO: 실제 Refresh 토큰
            "Bearer",
            3600,                        // TODO: 실제 만료 시간
            null                         // TODO: 사용자 정보
        ));
    }

    // Private Methods

    private String generateTempToken() {
        return "temp_" + UUID.randomUUID().toString().replace("-", "");
    }

    private void saveTempToken(String token, String method, String identifier) {
        String key = "auth:temp:" + token;
        TempTokenInfo info = new TempTokenInfo(method, identifier, System.currentTimeMillis());
        try {
            String json = new com.fasterxml.jackson.databind.ObjectMapper().writeValueAsString(info);
            authCodeRepository.save(key, json, tempTokenTtlSeconds);
        } catch (Exception e) {
            log.error("임시 토큰 저장 실패", e);
            throw new RuntimeException("임시 토큰 저장에 실패했습니다.", e);
        }
    }

    private TempTokenInfo getTempToken(String token) {
        String key = "auth:temp:" + token;
        String json = authCodeRepository.find(key);
        if (json == null) {
            return null;
        }
        try {
            return new com.fasterxml.jackson.databind.ObjectMapper().readValue(json, TempTokenInfo.class);
        } catch (Exception e) {
            log.error("임시 토큰 조회 실패", e);
            return null;
        }
    }

    private void deleteTempToken(String token) {
        String key = "auth:temp:" + token;
        authCodeRepository.delete(key);
    }

    private String maskIdentifier(String identifier) {
        if (identifier.contains("@")) {
            int atIndex = identifier.indexOf("@");
            return identifier.substring(0, 1) + "***" + identifier.substring(atIndex);
        } else if (identifier.length() >= 8) {
            return identifier.substring(0, 3) + "****" + identifier.substring(7);
        }
        return "***";
    }

    // Response DTOs

    private record EmailCodeResponse(String email, long expiresIn) {}
    private record SmsCodeResponse(String phoneNumber, long expiresIn) {}
    private record VerifyCodeResponse(String tempToken, String method) {}
    private record LoginResponse(
        String accessToken,
        String refreshToken,
        String tokenType,
        long expiresIn,
        Object user
    ) {}

    // Temp Token Info

    private record TempTokenInfo(
        String method,
        String identifier,
        long createdAt
    ) {}
}
