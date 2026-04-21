package com.team_tree.urmole.application.service.auth;

import java.net.URI;
import java.util.Map;
import java.util.UUID;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.team_tree.urmole.domain.auth.exception.AuthErrorCode;
import com.team_tree.urmole.domain.user.model.Role;
import com.team_tree.urmole.domain.user.model.Users;
import com.team_tree.urmole.infrastructure.external.notification.email.EmailService;
import com.team_tree.urmole.infrastructure.persistence.entity.UsersEntity;
import com.team_tree.urmole.infrastructure.persistence.repository.UsersRepository;
import com.team_tree.urmole.infrastructure.redis.repository.RedisRepository;
import com.team_tree.urmole.global.common.util.AuthCodeGenerator;
import com.team_tree.urmole.global.common.util.JWTUtil;
import com.team_tree.urmole.global.error.exception.BusinessException;
import com.team_tree.urmole.global.error.exception.CustomJWTException;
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
    private long accessTokenExpiresIn;

    @Value("${app.team_tree.time.token.refresh}")
    private long refreshTokenExpiresIn;

    @Value("${app.auth.temp-token.ttl:300}")
    private long tempTokenTtlSeconds;

    @Value("${app.cookie.access.token.var}")
    private String accessTokenKey;

    @Value("${app.cookie.refresh.token.var}")
    private String refreshTokenIdKey;

    @Value("${app.cookie.secure:true}")
    private boolean cookieSecure;

    @Value("${app.team_tree.time.token.refresh.rediskey}")
    private String refreshKey;

    @Value("${com.team_tree.base.url}")
    private String baseUrl;

    private String extractDomain(String url) {
        return URI.create(url).getHost();
    }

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
            throw new BusinessException(AuthErrorCode.CODE_EXPIRED);
        }

        MagicLinkTokenInfo tokenInfo;
        try {
            tokenInfo = objectMapper.readValue(json, MagicLinkTokenInfo.class);
        } catch (Exception e) {
            log.error("Magic Link 토큰 조회 실패", e);
            throw new BusinessException(AuthErrorCode.CODE_MISMATCH);
        }

        // 사용자 정보 조회
        UsersEntity entity = usersRepository.findByEmail(tokenInfo.email)
                .orElseThrow(() -> GlobalRuntimeException.ENTITY_NOT_FOUND());

        Users user = Users.fromEntity(entity);
        Map<String, Object> claims = user.getClaims();

        // Access Token 생성
        String accessToken = JWTUtil.generateToken(claims, accessTokenExpiresIn);

        // Refresh Token 생성 및 Redis 저장 (Refresh Rotation)
        String refreshToken = JWTUtil.generateToken(claims, refreshTokenExpiresIn);
        String refreshTokenId = UUID.randomUUID().toString();
        String redisKey = refreshKey + refreshTokenId;

        try {
            String refreshTokenInfo = objectMapper.writeValueAsString(
                new RefreshTokenInfo(tokenInfo.email, refreshToken)
            );
            // Refresh Token을 Redis에 저장 (초 단위)
            redisRepository.save(redisKey, refreshTokenInfo, refreshTokenExpiresIn);
            log.info("Refresh Token Redis 저장 완료: key={}", refreshKey);
        } catch (Exception e) {
            log.error("Refresh Token Redis 저장 실패", e);
            throw new RuntimeException("Refresh Token 저장에 실패했습니다.", e);
        }

        // Magic Link 토큰 삭제 (1회용)
        redisRepository.delete(key);

        // 쿠키 생성
        HttpHeaders headers = new HttpHeaders();

        // AccessToken 쿠키
        ResponseCookie accessCookie = ResponseCookie.from(accessTokenKey, accessToken)
                .httpOnly(true)
                .secure(cookieSecure)
                .domain(extractDomain(baseUrl))
                .sameSite("Lax")
                .path("/")
                .maxAge(accessTokenExpiresIn) // 초 단위
                .build();
        headers.add(HttpHeaders.SET_COOKIE, accessCookie.toString());

        // RefreshTokenId 쿠키 (실제 토큰이 아닌 ID만 저장)
        ResponseCookie refreshCookie = ResponseCookie.from(refreshTokenIdKey, refreshTokenId)
                .httpOnly(true)
                .secure(cookieSecure)
                .domain(extractDomain(baseUrl))
                .sameSite("Lax")
                .path("/")
                .maxAge(refreshTokenExpiresIn) // 초 단위
                .build();
        headers.add(HttpHeaders.SET_COOKIE, refreshCookie.toString());

        log.info("Magic Link 로그인 성공: email={}", maskEmail(tokenInfo.email));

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
     * Refresh Token 검증 및 새로운 토큰 발급
     * Refresh Token Rotation: 토큰 재발급 시 기존 토큰을 폐기하고 새로운 토큰 발급
     *
     * @param refreshTokenId 쿠키에 저장된 Refresh Token ID
     * @return 새로 발급된 Access Token 및 Refresh Token 정보가 담긴 ResponseEntity
     * @throws BusinessException Refresh Token이 유효하지 않거나 만료된 경우
     */
    @Transactional
    public ResponseEntity<?> refreshAccessToken(String refreshTokenId) {
        // 1. Redis에서 Refresh Token 정보 조회
        String redisKey = refreshKey + refreshTokenId;
        String json = redisRepository.find(redisKey);

        if (json == null) {
            log.warn("[Refresh Token 실패] Redis에 토큰 없음: refreshTokenId={}", refreshTokenId);
            throw new BusinessException(AuthErrorCode.REFRESH_TOKEN_NOT_FOUND);
        }

        RefreshTokenInfo tokenInfo;
        try {
            tokenInfo = objectMapper.readValue(json, RefreshTokenInfo.class);
        } catch (Exception e) {
            log.error("[Refresh Token 실패] 토큰 정보 파싱 오류: refreshTokenId={}", refreshTokenId, e);
            throw new BusinessException(AuthErrorCode.INVALID_REFRESH_TOKEN);
        }

        // 2. Refresh Token 검증 (서명 및 만료 여부 확인)
        try {
            JWTUtil.validateToken(tokenInfo.refreshToken());
        } catch (CustomJWTException e) {
            log.warn("[Refresh Token 실패] 토큰 검증 실패: refreshTokenId={}, error={}",
                    refreshTokenId, e.getErrorCode().getMessage());
            // 검증 실패 시 Redis에서 기존 토큰 삭제
            redisRepository.delete(redisKey);
            throw new BusinessException(AuthErrorCode.INVALID_REFRESH_TOKEN);
        }

        // 3. 사용자 정보 조회 (사용자가 존재하는지 확인)
        UsersEntity entity = usersRepository.findByEmail(tokenInfo.email())
                .orElseThrow(() -> {
                    log.warn("[Refresh Token 실패] 사용자 존재하지 않음: email={}", maskEmail(tokenInfo.email()));
                    redisRepository.delete(redisKey);
                    return new BusinessException(AuthErrorCode.USER_NOT_FOUND);
                });

        Users user = Users.fromEntity(entity);
        Map<String, Object> newClaims = user.getClaims();

        // 4. 새로운 Access Token 생성
        String newAccessToken = JWTUtil.generateToken(newClaims, accessTokenExpiresIn);

        // 5. 새로운 Refresh Token 생성 (Refresh Rotation)
        String newRefreshToken = JWTUtil.generateToken(newClaims, refreshTokenExpiresIn);
        String newRefreshTokenId = UUID.randomUUID().toString();
        String newRefreshKey = refreshKey + newRefreshTokenId;

        try {
            String newRefreshTokenInfo = objectMapper.writeValueAsString(
                new RefreshTokenInfo(tokenInfo.email(), newRefreshToken)
            );
            // 새로운 Refresh Token을 Redis에 저장
            redisRepository.save(newRefreshKey, newRefreshTokenInfo, refreshTokenExpiresIn);
            log.info("Refresh Token Redis 재저장 완료: key={}", newRefreshKey);
        } catch (Exception e) {
            log.error("Refresh Token Redis 저장 실패", e);
            throw new RuntimeException("Refresh Token 저장에 실패했습니다.", e);
        }

        // 6. 기존 Refresh Token 삭제 (Refresh Rotation)
        redisRepository.delete(refreshKey);
        log.info("기존 Refresh Token 삭제 완료: key={}", refreshKey);

        // 7. 쿠키 생성
        HttpHeaders headers = new HttpHeaders();

        // 새로운 Access Token 쿠키
        ResponseCookie accessCookie = ResponseCookie.from(accessTokenKey, newAccessToken)
                .httpOnly(true)
                .secure(cookieSecure)
                .domain(extractDomain(baseUrl))
                .sameSite("Lax")
                .path("/")
                .maxAge(accessTokenExpiresIn)
                .build();
        headers.add(HttpHeaders.SET_COOKIE, accessCookie.toString());

        // 새로운 RefreshTokenId 쿠키
        ResponseCookie refreshCookie = ResponseCookie.from(refreshTokenIdKey, newRefreshTokenId)
                .httpOnly(true)
                .secure(cookieSecure)
                .domain(extractDomain(baseUrl))
                .sameSite("Lax")
                .path("/")
                .maxAge(refreshTokenExpiresIn)
                
                .build();
        headers.add(HttpHeaders.SET_COOKIE, refreshCookie.toString());

        log.info("[Refresh Token 성공] email={}, newRefreshTokenId={}",
                maskEmail(tokenInfo.email()), newRefreshTokenId);

        return ResponseEntity.ok()
                .headers(headers)
                .body(newClaims);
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

    private record RefreshTokenInfo(
        String email,
        String refreshToken
    ) {}
}
