package com.team_tree.urmole.global.error.code.impl;

import org.springframework.http.HttpStatus;

import com.team_tree.urmole.global.error.code.ErrorCode;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public enum CookieErrorCode implements ErrorCode{
    COOKIE_NO_EXSIST(HttpStatus.NOT_FOUND, "쿠키가 존재하지 않습니다.");

    private final HttpStatus status;
    private final String message;
}
