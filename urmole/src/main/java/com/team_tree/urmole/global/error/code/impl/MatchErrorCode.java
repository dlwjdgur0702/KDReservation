package com.team_tree.urmole.global.error.code.impl;

import org.springframework.http.HttpStatus;

import com.team_tree.urmole.global.error.code.ErrorCode;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public enum MatchErrorCode implements ErrorCode {
    TEAM_MUST_BE_DIFFERENT(HttpStatus.BAD_REQUEST, "Home and away teams must be different");
    // INVALID_DATE_RANGE(HttpStatus.BAD_REQUEST, "createdAfter must be before createdBefore"),
    // INVALID_SORT_FIELD(HttpStatus.BAD_REQUEST, "invalid sort field");

    private final HttpStatus status;
    private final String message;
}
