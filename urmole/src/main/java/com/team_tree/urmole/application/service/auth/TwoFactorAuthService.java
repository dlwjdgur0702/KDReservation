package com.team_tree.urmole.application.service.auth;

import java.util.Map;

import org.springframework.beans.factory.annotation.Value;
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
    public ResponseDTO<?> sendMagicLink(String email, String baseUrl) {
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

        return ResponseDTO.ok("Magic Link를 이메일로 발송했습니다.", new MagicLinkResponse(email, tempTokenTtlSeconds));
    }

    /**
     * Magic Link 토큰 검증 및 로그인
     * @param token Magic Link 토큰
     * @return JWT 토큰 정보
     */
    public ResponseDTO<?> verifyMagicLink(String token) {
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

        claims.put("accessToken", accessToken);
        claims.put("refreshToken", refreshToken);
        // Magic Link 토큰 삭제 (1회용)
        redisRepository.delete(key);

        // log.info("Magic Link 로그인 성공: email={}", maskIdentifier(tokenInfo.email()));

        return ResponseDTO.ok("로그인이 완료되었습니다.", claims);
    }

    public boolean checkAdminUser(AdminLoginRequest request) {
        UsersEntity entity = usersRepository.findByEmail(request.getEmail())
            .orElseThrow(() -> new BusinessException(AuthErrorCode.USER_NOT_FOUND));
        
        if (!entity.getRoles().contains(Role.ADMIN) && !passwordEncoder.matches(request.getPassword(), entity.getPassword())) {
            throw new BusinessException(AuthErrorCode.AUTHENTICATION_FAILED);
        }
        
        return true;
    }

    // Response DTOs
    private record MagicLinkResponse(String email, long expiresIn) {}

    private record MagicLinkTokenInfo(
        String email,
        long createdAt
    ) {}
}
