package com.team_tree.urmole.global.error.code.impl;

import org.springframework.http.HttpStatus;

import com.team_tree.urmole.global.error.code.ErrorCode;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public enum MatchErrorCode implements ErrorCode {
    INVALID_DATE_RANGE(HttpStatus.BAD_REQUEST, "createdAfter must be before createdBefore"),
    INVALID_SORT_FIELD(HttpStatus.BAD_REQUEST, "invalid sort field");

    private final HttpStatus status;
    private final String message;
}
