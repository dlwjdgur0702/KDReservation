package com.team_tree.urmole.interfaces.rest.admin;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.team_tree.urmole.application.service.auth.TwoFactorAuthService;
import com.team_tree.urmole.global.common.util.CookieUtil;
import com.team_tree.urmole.interfaces.dto.request.auth.AdminLoginRequest;
import com.team_tree.urmole.interfaces.dto.request.auth.SendEmailCodeRequest;
import com.team_tree.urmole.interfaces.dto.request.auth.VerifyCodeRequest;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.log4j.Log4j2;

import java.util.Map;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;

/**
 * 관리자 2차 인증 Controller
 */
@RestController
@Log4j2
@RequestMapping("/api/admin/auth")
@RequiredArgsConstructor
public class AdminAuthController {

    @Value("${com.team_tree.base.url}")
    private String baseUrl;

    private final TwoFactorAuthService twoFactorAuthService;

    /**
     * 이메일로 인증 코드 발송
     * POST /api/admin/auth/send-email-code
     */
    @PostMapping("/send-magic-link")
    public ResponseEntity<?> sendMagicLink(@Valid @RequestBody SendEmailCodeRequest request) {
        return twoFactorAuthService.sendMagicLink(request.getEmail(), request.getBaseUrl());
    }

    /**
     * 인증 코드 검증
     * POST /api/admin/auth/verify-code
     */
    @PostMapping("/verify-magic-link")
    @Transactional(readOnly = true)
    public ResponseEntity<?> verifyMagicLink(@Valid @RequestBody VerifyCodeRequest request) {
        return twoFactorAuthService.verifyMagicLink(request.getToken());
    }

    /**
     * 관리자 로그인 (임시 토큰으로 JWT 발급)
     * POST /api/admin/auth/login
     */
    @PostMapping("/login")
    @Transactional(readOnly = true)
    public ResponseEntity<?> login(@Valid @RequestBody AdminLoginRequest request) {
        log.info("관리자 로그인 요청");
        Map<String, Boolean> result = Map.of("result", twoFactorAuthService.checkAdminUser(request));
        return ResponseEntity.ok(result);
    }

    /**
     * Access Token 갱신
     * Refresh Token을 검증하고 새로운 Access Token을 발급
     * POST /api/admin/auth/refresh
     */
    @PostMapping("/refresh")
    @Transactional(readOnly = true)
    public ResponseEntity<?> refreshToken(HttpServletRequest request) {
        String refreshTokenId = CookieUtil.getCookie("refresh_token_id", request.getCookies());
        return twoFactorAuthService.refreshAccessToken(refreshTokenId);
    }
    
}
