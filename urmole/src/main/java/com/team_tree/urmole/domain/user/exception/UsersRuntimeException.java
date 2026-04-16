package com.team_tree.urmole.domain.user.exception;


import com.team_tree.urmole.global.error.code.ErrorCode;
import com.team_tree.urmole.global.error.code.impl.UserErrorCode;

import lombok.Getter;

@Getter
public class UsersRuntimeException extends RuntimeException {
    private final ErrorCode errorCode;

    public UsersRuntimeException(ErrorCode errorCode) {
        super(errorCode.getMessage());
        this.errorCode = errorCode;
    }

    public static UsersRuntimeException USER_ROLE_INCORRECT() {
        return new UsersRuntimeException(UserErrorCode.USER_ROLE_INCORRECT);
    } //

    public static UsersRuntimeException USER_ROLE_EXSIST() {
        return new UsersRuntimeException(UserErrorCode.USER_ROLE_EXSIST);
    } // 이미 존재하는 권한

    public static UsersRuntimeException USER_ALREADY_EXISTS() {
        return new UsersRuntimeException(UserErrorCode.USER_ALREADY_EXISTS);
    } //아이디가 이미 생성되어 있음

    public static UsersRuntimeException INVALID_EAMIL_FORMAT() {
        return new UsersRuntimeException(UserErrorCode.INVALID_EAMIL_FORMAT);
    } //아이디 유효성 검사 실패

    public static UsersRuntimeException INVALID_PASSWORD_FORMAT() {
        return new UsersRuntimeException(UserErrorCode.INVALID_PASSWORD_FORMAT);
    } //패스워드 유효성 검사 실패

    public static UsersRuntimeException SOCIAL_USER_LOGIN_NOT_ALLOWED() {
        return new UsersRuntimeException(UserErrorCode.SOCIAL_USER_LOGIN_NOT_ALLOWED);
    } //소설 계정으로 일반 로그인 시도

}