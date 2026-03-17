package com.team_tree.urmole.global.error.code.impl;

import org.springframework.http.HttpStatus;

import com.team_tree.urmole.global.error.code.ErrorCode;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public enum TeamErrorCode implements ErrorCode {
    ENTITY_NOT_FOUND(HttpStatus.NOT_FOUND, "can not find Team in Database"),
    NO_ID(HttpStatus.BAD_REQUEST, "no Id Found"),
    INIT_ERROR(HttpStatus.INTERNAL_SERVER_ERROR, "initializing Error"),
    NO_STADIUM_ID(HttpStatus.BAD_REQUEST, "no stadiumId Found"),
    REQUIRED_NAME(HttpStatus.BAD_REQUEST, "name is required"),
    REQUIRED_FOUNDATION_DATE(HttpStatus.BAD_REQUEST, "foundationDate is required");

    private final HttpStatus status;
    private final String message;
}
