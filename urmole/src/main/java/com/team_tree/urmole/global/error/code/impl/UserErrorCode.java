package com.team_tree.urmole.global.error.code.impl;

import org.springframework.http.HttpStatus;

import com.team_tree.urmole.global.error.code.ErrorCode;

import lombok.AllArgsConstructor;
import lombok.Getter;


@Getter
@AllArgsConstructor
public enum UserErrorCode implements ErrorCode {
    USER_ROLE_INCORRECT(HttpStatus.BAD_REQUEST, "invalid user role"),
    USER_ROLE_EXSIST(HttpStatus.BAD_REQUEST, "user role already exists"),
    USER_ALREADY_EXISTS(HttpStatus.BAD_REQUEST, "user already exists"),
    INVALID_EAMIL_FORMAT(HttpStatus.BAD_REQUEST, "invalid email format"),
    INVALID_PASSWORD_FORMAT(HttpStatus.BAD_REQUEST, "invalid password format"),
    SOCIAL_USER_LOGIN_NOT_ALLOWED(HttpStatus.BAD_REQUEST, "Social login account, please use social login button"); 
    //역할을 여러 개 주니까 쉼표를 써줘야 한다.    
    
    private final HttpStatus status;
    private final String message;
}
