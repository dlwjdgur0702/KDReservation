package com.team_tree.urmole.global.error.code.impl;

import org.springframework.http.HttpStatus;

import com.team_tree.urmole.global.error.code.ErrorCode;

import lombok.AllArgsConstructor;
import lombok.Getter;


@Getter
@AllArgsConstructor
public enum UserErrorCode implements ErrorCode {
    USER_ROLE_INCORRECT(HttpStatus.BAD_REQUEST, "잘못된 사용자 권한입니다. 다시 시도해 주세요."),
    USER_ROLE_EXSIST(HttpStatus.BAD_REQUEST, "이미 설정된 사용자 권한이 존재합니다."),
    USER_ALREADY_EXISTS(HttpStatus.BAD_REQUEST, "이미 가입된 회원입니다. 로그인하시겠습니까?"),
    INVALID_EAMIL_FORMAT(HttpStatus.BAD_REQUEST, "이메일 형식이 올바르지 않습니다. (예: hit3@example.com)"),
    INVALID_PASSWORD_FORMAT(HttpStatus.BAD_REQUEST, "비밀번호는 8자 이상의 영문, 숫자 조합이어야 합니다."),
    SOCIAL_USER_LOGIN_NOT_ALLOWED(HttpStatus.BAD_REQUEST, "소셜 계정으로 가입된 회원입니다. 소셜 로그인 버튼을 이용해 주세요."); 
    //역할을 여러 개 주니까 쉼표를 써줘야 한다.    
    
    private final HttpStatus status;
    private final String message;
}
