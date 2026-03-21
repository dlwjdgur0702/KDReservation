package com.team_tree.urmole.global.error.code.impl;

import org.springframework.http.HttpStatus;

import com.team_tree.urmole.global.error.code.ErrorCode;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public enum MatchScheduleErrorCode implements ErrorCode {
    NOT_ENOUGH_PARAMETERS(HttpStatus.BAD_REQUEST, "not enough parameters");

    private final HttpStatus status;
    private final String message;
}
