package com.team_tree.urmole.interfaces.rest.admin;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.team_tree.urmole.application.service.auth.TwoFactorAuthService;
import com.team_tree.urmole.global.common.dto.ResponseDTO;
import com.team_tree.urmole.interfaces.dto.request.auth.AdminLoginRequest;
import com.team_tree.urmole.interfaces.dto.request.auth.SendEmailCodeRequest;
import com.team_tree.urmole.interfaces.dto.request.auth.SendSmsCodeRequest;
import com.team_tree.urmole.interfaces.dto.request.auth.VerifyCodeRequest;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.log4j.Log4j2;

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

    private final TwoFactorAuthService twoFactorAuthService;

    /**
     * 이메일로 인증 코드 발송
     * POST /api/admin/auth/send-email-code
     */
    @PostMapping("/send-email-code")
    public ResponseDTO<?> sendEmailCode(@Valid @RequestBody SendEmailCodeRequest request) {
        log.info("이메일 인증 코드 발송 요청: email={}", maskEmail(request.getEmail()));
        return twoFactorAuthService.sendEmailCode(request);
    }

    /**
     * SMS로 인증 코드 발송
     * POST /api/admin/auth/send-sms-code
     */
    @PostMapping("/send-sms-code")
    public ResponseDTO<?> sendSmsCode(@Valid @RequestBody SendSmsCodeRequest request) {
        log.info("SMS 인증 코드 발송 요청: phoneNumber={}", maskPhoneNumber(request.getPhoneNumber()));
        return twoFactorAuthService.sendSmsCode(request);
    }

    /**
     * 인증 코드 검증
     * POST /api/admin/auth/verify-code
     */
    @PostMapping("/verify-code")
    public ResponseDTO<?> verifyCode(@Valid @RequestBody VerifyCodeRequest request) {
        log.info("인증 코드 검증 요청: method={}", request.getMethod());
        return twoFactorAuthService.verifyCode(request);
    }

    /**
     * 관리자 로그인 (임시 토큰으로 JWT 발급)
     * POST /api/admin/auth/login
     */
    @PostMapping("/login")
    public ResponseDTO<?> login(@Valid @RequestBody AdminLoginRequest request) {
        log.info("관리자 로그인 요청");
        return twoFactorAuthService.login(request);
    }

    // Private Methods

    private String maskEmail(String email) {
        if (email == null || email.isEmpty()) {
            return "";
        }
        int atIndex = email.indexOf("@");
        if (atIndex > 0) {
            return email.substring(0, 1) + "***" + email.substring(atIndex);
        }
        return "***";
    }

    private String maskPhoneNumber(String phoneNumber) {
        if (phoneNumber == null || phoneNumber.length() < 8) {
            return "***";
        }
        return phoneNumber.substring(0, 3) + "****" + phoneNumber.substring(7);
    }
}
