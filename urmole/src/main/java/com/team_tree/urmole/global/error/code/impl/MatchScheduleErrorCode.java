package com.team_tree.urmole.global.error.code.impl;

import org.springframework.http.HttpStatus;

import com.team_tree.urmole.global.error.code.ErrorCode;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public enum MatchScheduleErrorCode implements ErrorCode {
    NOT_ENOUGH_PARAMETERS(HttpStatus.BAD_REQUEST, "not enough parameters"),
    SAME_TEAM_NOT_ALLOWED(HttpStatus.BAD_REQUEST, "홈팀과 어웨이팀은 같을 수 없습니다");

    private final HttpStatus status;
    private final String message;
}
