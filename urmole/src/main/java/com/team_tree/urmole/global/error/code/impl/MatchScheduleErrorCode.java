package com.team_tree.urmole.global.error.code.impl;

import org.springframework.http.HttpStatus;

import com.team_tree.urmole.global.error.code.ErrorCode;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public enum MatchScheduleErrorCode implements ErrorCode {
    NOT_ENOUGH_PARAMETERS(HttpStatus.BAD_REQUEST, "not enough parameters"),
    SAME_TEAM_NOT_ALLOWED(HttpStatus.BAD_REQUEST, "홈팀과 어웨이팀은 같을 수 없습니다"),
    INVALID_DAYS_PARAM(HttpStatus.BAD_REQUEST, "Days parameter must be between 1 and 30"),
    INVALID_YEAR_PARAM(HttpStatus.BAD_REQUEST, "Year parameter must be between 2020 and 2100"),
    INVALID_MONTH_PARAM(HttpStatus.BAD_REQUEST, "Month parameter must be between 1 and 12");

    private final HttpStatus status;
    private final String message;
}
