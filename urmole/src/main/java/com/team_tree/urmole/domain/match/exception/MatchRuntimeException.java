package com.team_tree.urmole.domain.match.exception;

import com.team_tree.urmole.global.error.code.ErrorCode;
import com.team_tree.urmole.global.error.code.impl.MatchErrorCode;

import lombok.Getter;

@Getter
public class MatchRuntimeException extends RuntimeException {
    private final ErrorCode errorCode;

    public MatchRuntimeException(ErrorCode errorCode) {
        super(errorCode.getMessage());
        this.errorCode = errorCode;
    }

    public static MatchRuntimeException TEAM_MUST_BE_DIFFERENT() {
        return new MatchRuntimeException(MatchErrorCode.TEAM_MUST_BE_DIFFERENT);
    }


    // public static MatchRuntimeException invalidDateRange() {
    //     return new MatchRuntimeException(MatchErrorCode.INVALID_DATE_RANGE);
    // }

    // public static MatchRuntimeException invalidSortField() {
    //     return new MatchRuntimeException(MatchErrorCode.INVALID_SORT_FIELD);
    // }
}
