package com.team_tree.urmole.global.error.exception;

import com.team_tree.urmole.global.error.code.ErrorCode;
import com.team_tree.urmole.global.error.code.impl.CookieErrorCode;

import lombok.Getter;

@Getter
public class CustomCookieException extends RuntimeException {
    private ErrorCode errorCode;
    public CustomCookieException(ErrorCode errorCode) {
        super(errorCode.getMessage());
        this.errorCode = errorCode;
    }

    public static CustomCookieException COOKIE_NO_EXSIST() {
        return new CustomCookieException(CookieErrorCode.COOKIE_NO_EXSIST);
    }
}
