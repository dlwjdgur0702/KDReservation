package com.team_tree.urmole.global.error.code.impl;

import org.springframework.http.HttpStatus;

import com.team_tree.urmole.global.error.code.ErrorCode;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public enum RedisErrorCode implements ErrorCode {
    REDIS_CONNECTION_ERROR(HttpStatus.INTERNAL_SERVER_ERROR, "Redis connection error"),
    REDIS_PUBLISH_ERROR(HttpStatus.INTERNAL_SERVER_ERROR, "Redis publish error"),
    REDIS_SUBSCRIBE_ERROR(HttpStatus.INTERNAL_SERVER_ERROR, "Redis subscribe error"),
    REDIS_KEY_NOT_FOUND(HttpStatus.NOT_FOUND, "Redis key not found"),
    REDIS_OPERATION_TIMEOUT(HttpStatus.REQUEST_TIMEOUT, "Redis operation timeout"),
    REDIS_SEAT_LOCK(HttpStatus.BAD_REQUEST, "Redis Seat Lock Error"),
    REDIS_UNKNOWN_ERROR(HttpStatus.INTERNAL_SERVER_ERROR, "Unknown Redis error");

    private final HttpStatus status;
    private final String message;
}
