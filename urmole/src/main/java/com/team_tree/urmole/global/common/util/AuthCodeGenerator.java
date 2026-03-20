package com.team_tree.urmole.global.common.util;

import java.security.SecureRandom;

/**
 * 6자리 인증 코드 생성기
 * SecureRandom을 사용하여 예측 불가능한 랜덤 코드 생성
 */
public class AuthCodeGenerator {

    private static final SecureRandom RANDOM = new SecureRandom();
    private static final int CODE_LENGTH = 6;
    private static final int MAX_CODE = 1_000_000;

    /**
     * 6자리 인증 코드 생성
     * @return 6자리 숫자 문자열 (예: "012345", "987654")
     */
    public static String generate() {
        int code = RANDOM.nextInt(MAX_CODE);
        return String.format("%06d", code);
    }

    private AuthCodeGenerator() {
        // 유틸리티 클래스이므로 private 생성자
    }
}
