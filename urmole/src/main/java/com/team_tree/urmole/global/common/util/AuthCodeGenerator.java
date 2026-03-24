package com.team_tree.urmole.global.common.util;

import java.security.SecureRandom;
import java.util.Base64;

/**
 * 인증 코드/토큰 생성기
 * SecureRandom을 사용하여 예측 불가능한 랜덤 값 생성
 */
public class AuthCodeGenerator {

    private static final SecureRandom RANDOM = new SecureRandom();
    private static final int MAX_CODE = 1_000_000;

    // Magic Link 토큰 생성용 상수 (32 bytes = 256 bits)
    private static final int TOKEN_BYTES = 32;
    private static final Base64.Encoder URL_SAFE_ENCODER = Base64.getUrlEncoder().withoutPadding();

    /**
     * 6자리 인증 코드 생성
     * @return 6자리 숫자 문자열 (예: "012345", "987654")
     */
    public static String generate() {
        int code = RANDOM.nextInt(MAX_CODE);
        return String.format("%06d", code);
    }

    /**
     * Magic Link용 암호화 토큰 생성
     * 32 bytes (256 bits) 랜덤 값을 Base64 URL-safe로 인코딩
     *
     * @return URL-safe 암호화 토큰 (예: "xY8zK2nPqR5vT9wL4mN6oP7sQ3rJ8hU1kV2cX5bZ7dA")
     */
    public static String generateMagicLinkToken() {
        byte[] tokenBytes = new byte[TOKEN_BYTES];
        RANDOM.nextBytes(tokenBytes);
        return URL_SAFE_ENCODER.encodeToString(tokenBytes);
    }

    private AuthCodeGenerator() {
        // 유틸리티 클래스이므로 private 생성자
    }
}
