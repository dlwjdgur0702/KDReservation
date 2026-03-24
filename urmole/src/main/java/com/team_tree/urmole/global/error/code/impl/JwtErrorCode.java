package com.team_tree.urmole.global.error.code.impl;

import org.springframework.http.HttpStatus;

import com.team_tree.urmole.global.error.code.ErrorCode;

import lombok.AllArgsConstructor;
import lombok.Getter;


@Getter
@AllArgsConstructor
public enum JwtErrorCode implements ErrorCode {
    REFRESH_TOKEN_EXPIRED(HttpStatus.UNAUTHORIZED, "Refresh token expired"),
    ACCESS_TOKEN_EXPIRED(HttpStatus.UNAUTHORIZED, "Access token expired"),
    INVALID_TOKEN(HttpStatus.UNAUTHORIZED, "Invalid token"),
    INVALID_SIGNATURE(HttpStatus.UNAUTHORIZED, "Invalid signature"),
    INVALID_CLAIMS(HttpStatus.UNAUTHORIZED, "Invalid claims"),
    EXPIRED_TOKEN(HttpStatus.UNAUTHORIZED, "Expired token"),
    UNSUPPORTED_TOKEN(HttpStatus.UNAUTHORIZED, "Unsupported token"),
    MELFORMED_TOKEN(HttpStatus.UNAUTHORIZED, "Malformed token"),
    UNOWN_ERROR(HttpStatus.UNAUTHORIZED, "Unknown error");

    

    private final HttpStatus status;
    private final String message;
}
