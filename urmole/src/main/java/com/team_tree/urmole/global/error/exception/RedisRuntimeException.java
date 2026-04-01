package com.team_tree.urmole.global.error.exception;

import com.team_tree.urmole.global.error.code.ErrorCode;
import com.team_tree.urmole.global.error.code.impl.RedisErrorCode;

import lombok.Getter;


@Getter
public class RedisRuntimeException extends RuntimeException {
    private final ErrorCode errorCode;

    public RedisRuntimeException(ErrorCode errorCode) {
        super(errorCode.getMessage());
        this.errorCode = errorCode;
    }

    public static RedisRuntimeException REDIS_KEY_NOT_FOUND() {
        return new RedisRuntimeException(RedisErrorCode.REDIS_KEY_NOT_FOUND);
    }

    public static RedisRuntimeException REDIS_PUBLISH_ERROR() {
        return new RedisRuntimeException(RedisErrorCode.REDIS_PUBLISH_ERROR);
    }

    public static RedisRuntimeException REDIS_SUBSCRIBE_ERROR() {
        return new RedisRuntimeException(RedisErrorCode.REDIS_SUBSCRIBE_ERROR);
    }

    public static RedisRuntimeException REDIS_UNKNOWN_ERROR() {
        return new RedisRuntimeException(RedisErrorCode.REDIS_UNKNOWN_ERROR);
    }

    public static RedisRuntimeException REDIS_SEAT_LOCK() {
        return new RedisRuntimeException(RedisErrorCode.REDIS_SEAT_LOCK);
    }
}