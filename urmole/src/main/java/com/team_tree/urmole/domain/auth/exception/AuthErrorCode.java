package com.team_tree.urmole.domain.auth.exception;

import org.springframework.http.HttpStatus;

import com.team_tree.urmole.global.error.code.ErrorCode;

import lombok.AllArgsConstructor;
import lombok.Getter;

/**
 * 2차 인증 관련 에러 코드
 */
@Getter
@AllArgsConstructor
public enum AuthErrorCode implements ErrorCode {
    USER_NOT_FOUND(HttpStatus.BAD_REQUEST, "존재하지 않는 관리자 이메일입니다."),
    AUTHENTICATION_FAILED(HttpStatus.UNAUTHORIZED, "권한이 없는 사용자입니다."),
    RATE_LIMIT_EXCEEDED(HttpStatus.TOO_MANY_REQUESTS, "1분에 1회만 요청할 수 있습니다."),
    CODE_MISMATCH(HttpStatus.BAD_REQUEST, "인증 코드가 올바르지 않습니다."),
    CODE_EXPIRED(HttpStatus.GONE, "인증 시간이 만료되었습니다. 다시 요청해주세요."),
    INVALID_METHOD(HttpStatus.BAD_REQUEST, "올바른 인증 방법이 아닙니다."),
    MAX_VERIFY_ATTEMPTS_EXCEEDED(HttpStatus.BAD_REQUEST, "인증 시도 횟수를 초과했습니다."),
    INVALID_REFRESH_TOKEN(HttpStatus.UNAUTHORIZED, "유효하지 않은 리프레시 토큰입니다."),
    REFRESH_TOKEN_NOT_FOUND(HttpStatus.NOT_FOUND, "리프레시 토큰을 찾을 수 없습니다.");

    private final HttpStatus status;
    private final String message;
}
