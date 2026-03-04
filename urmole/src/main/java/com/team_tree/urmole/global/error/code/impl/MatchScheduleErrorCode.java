package com.team_tree.urmole.global.error.code.impl;

import org.springframework.http.HttpStatus;

import com.team_tree.urmole.global.error.code.ErrorCode;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public enum MatchScheduleErrorCode implements ErrorCode {
    DEL_FLAG_ON(HttpStatus.NOT_FOUND, "data already deleted"),
    NO_DATA_EXSIST(HttpStatus.NOT_FOUND, "no data exsist"),
    NOT_ENOUGH_PARAMETERS(HttpStatus.BAD_REQUEST, "not enough parameters");

    private final HttpStatus status;
    private final String message;
}
