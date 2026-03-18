package com.team_tree.urmole.global.error.code.impl;

import org.springframework.http.HttpStatus;

import com.team_tree.urmole.global.error.code.ErrorCode;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public enum SeatErrorCode implements ErrorCode {
    STATUS_INCORRECT(HttpStatus.BAD_REQUEST, "invalid seat status");

    private final HttpStatus status;
    private final String message;

}
