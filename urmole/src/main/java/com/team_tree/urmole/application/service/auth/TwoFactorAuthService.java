package com.team_tree.urmole.application.service.auth;

import java.util.Base64;
import java.util.Map;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.team_tree.urmole.domain.auth.exception.AuthErrorCode;
import com.team_tree.urmole.domain.user.model.Role;
import com.team_tree.urmole.domain.user.model.Users;
import com.team_tree.urmole.infrastructure.persistence.entity.UsersEntity;
import com.team_tree.urmole.infrastructure.persistence.repository.UsersRepository;
import com.team_tree.urmole.infrastructure.redis.repository.RedisRepository;
import com.team_tree.urmole.global.common.dto.ResponseDTO;
import com.team_tree.urmole.global.common.util.AuthCodeGenerator;
import com.team_tree.urmole.global.common.util.JWTUtil;
import com.team_tree.urmole.global.error.exception.BusinessException;
import com.team_tree.urmole.global.error.exception.GlobalRuntimeException;
import com.team_tree.urmole.interfaces.dto.request.auth.AdminLoginRequest;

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
    private final RedisRepository redisRepository;
    private final UsersRepository usersRepository;
    private final ObjectMapper objectMapper;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.team_tree.time.token.access}")
    private int accessTokenExpiresIn;

    @Value("${app.team_tree.time.token.refresh}")
    private int refreshTokenExpiresIn;

    @Value("${app.auth.temp-token.ttl:300}")
    private long tempTokenTtlSeconds;

    /**
     * Magic Link 발송
     * @param email 수신 이메일
     * @param baseUrl 기본 URL (예: "https://example.com/api/admin/auth/magic-link/verify")
     * @return 발송된 Magic Link 정보
     */
    public ResponseEntity<?> sendMagicLink(String email, String baseUrl) {
        // 사용자 존재 확인
        if (!usersRepository.existsByEmailAndRole(email, Role.ADMIN)) {
            throw new BusinessException(AuthErrorCode.USER_NOT_FOUND);
        }

        // Magic Link 토큰 생성 및 저장
        String token = AuthCodeGenerator.generateMagicLinkToken();
        String key = "auth:magic:" + token;

        // Redis에 토큰 저장 (이메일 정보와 함께)
        MagicLinkTokenInfo tokenInfo = new MagicLinkTokenInfo(email, System.currentTimeMillis());

        try {
            String json = objectMapper.writeValueAsString(tokenInfo);
            redisRepository.save(key, json, tempTokenTtlSeconds);
        } catch (Exception e) {
            log.error("Magic Link 토큰 저장 실패", e);
            throw new RuntimeException("Magic Link 토큰 저장에 실패했습니다.", e);
        }

        // Magic Link URL 생성
        String magicLinkUrl = baseUrl + "?token=" + token;

        // 이메일 발송
        emailService.sendMagicLink(email, magicLinkUrl);

        return ResponseEntity.ok(new MagicLinkResponse("Magic Link를 이메일로 발송했습니다.", email, tempTokenTtlSeconds));
    }

    /**
     * Magic Link 토큰 검증 및 로그인
     * @param token Magic Link 토큰
     * @return JWT 토큰 정보
     */
    public ResponseEntity<?> verifyMagicLink(String token) {
        String key = "auth:magic:" + token;
        String json = redisRepository.find(key);

        if (json == null) {
            throw new BusinessException(AuthErrorCode.CODE_EXPIRED); // 또는 TEMP_TOKEN_EXPIRED
        }

        MagicLinkTokenInfo tokenInfo;
        try {
            tokenInfo = objectMapper.readValue(json, MagicLinkTokenInfo.class);
        } catch (Exception e) {
            log.error("Magic Link 토큰 조회 실패", e);
            throw new BusinessException(AuthErrorCode.CODE_MISMATCH);
        }

        // TODO: JWT 토큰 발급 로직
        // - 사용자 정보 조회 (tokenInfo.email())
        // - Access Token, Refresh Token 생성
        // - 토큰 저장 (Redis/DB)
        UsersEntity entity = usersRepository.findByEmail(tokenInfo.email)
                .orElseThrow(() -> GlobalRuntimeException.ENTITY_NOT_FOUND());

        Users user = Users.fromEntity(entity);
        Map<String, Object> claims = user.getClaims();
        String accessToken = JWTUtil.generateToken(claims, accessTokenExpiresIn);
        String refreshToken = JWTUtil.generateToken(claims, refreshTokenExpiresIn);

        // Magic Link 토큰 삭제 (1회용)
        redisRepository.delete(key);

        HttpHeaders headers = new HttpHeaders();

        // token을 쿠키에 담아서 응답
        ResponseCookie accessCookie = ResponseCookie.from("accessToken", accessToken)
                .httpOnly(true)
                .secure(true)
                .path("/")
                .build();

        ResponseCookie refreshCookie = ResponseCookie.from("refreshToken", refreshToken)
                .httpOnly(true)
                .secure(true)
                .path("/")
                .build();

        headers.add(HttpHeaders.SET_COOKIE, accessCookie.toString());
        headers.add(HttpHeaders.SET_COOKIE, refreshCookie.toString());

        // 사용자 정보를 쿠키에 저장 (프론트엔드에서 접근 가능하도록 httpOnly=false)
        try {
            String userInfoJson = objectMapper.writeValueAsString(claims);
            // Base64 인코딩으로 쿠키 값에 특수문자 처리
            String encodedUserInfo = Base64.getEncoder().encodeToString(userInfoJson.getBytes());
            ResponseCookie userCookie = ResponseCookie.from("userInfo", encodedUserInfo)
                    .path("/")
                    .secure(true)
                    .sameSite("Strict")
                    .maxAge(7 * 24 * 60 * 60) // 7일
                    .build();
            headers.add(HttpHeaders.SET_COOKIE, userCookie.toString());
        } catch (Exception e) {
            log.error("userInfo 쿠키 생성 실패", e);
            // userInfo 쿠키 생성 실패해도 로그인은 계속 진행
        }

        // log.info("Magic Link 로그인 성공: email={}", maskIdentifier(tokenInfo.email()));

        return ResponseEntity.ok()
                .headers(headers)        
                .body(claims);
    }

    /**
     * 관리자 사용자 확인 (이메일, 역할, 비밀번호 검증)
     * @param request 로그인 요청 (이메일, 비밀번호)
     * @return 검증 성공 시 true
     * @throws BusinessException 사용자 없음 / 권한 없음 / 비밀번호 불일치
     */
    public boolean checkAdminUser(AdminLoginRequest request) {
        String email = request.getEmail();

        // 1. 사용자 조회
        UsersEntity entity = usersRepository.findByEmail(email)
            .orElseThrow(() -> {
                log.warn("[관리자 로그인 실패] 존재하지 않는 이메일: {}", maskEmail(email));
                return new BusinessException(AuthErrorCode.USER_NOT_FOUND);
            });

        // 2. ADMIN 역할 확인
        if (!entity.getRoles().contains(Role.ADMIN)) {
            log.warn("[관리자 로그인 실패] ADMIN 권한 없음: email={}, roles={}", maskEmail(email), entity.getRoles());
            throw new BusinessException(AuthErrorCode.AUTHENTICATION_FAILED);
        }

        // 3. 비밀번호 검증
        if (!passwordEncoder.matches(request.getPassword(), entity.getPassword())) {
            log.warn("[관리자 로그인 실패] 비밀번호 불일치: email={}", maskEmail(email));
            throw new BusinessException(AuthErrorCode.AUTHENTICATION_FAILED);
        }

        log.info("[관리자 로그인 성공] email={}", maskEmail(email));
        return true;
    }

    /**
     * 이메일 마스킹 (보안 로깅용)
     * 예: admin@example.com -> a***n@example.com
     */
    private String maskEmail(String email) {
        if (email == null || email.isEmpty()) {
            return "UNKNOWN";
        }
        int atIndex = email.indexOf("@");
        if (atIndex <= 2) {
            return "***@" + email.substring(atIndex + 1);
        }
        String local = email.substring(0, atIndex);
        String domain = email.substring(atIndex);
        return local.charAt(0) + "***" + local.charAt(local.length() - 1) + domain;
    }

    // Response DTOs
    private record MagicLinkResponse(String message, String email, long expiresIn) {}

    private record MagicLinkTokenInfo(
        String email,
        long createdAt
    ) {}
}
