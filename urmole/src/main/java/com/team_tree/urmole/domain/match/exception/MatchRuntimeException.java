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

    public static MatchRuntimeException noEntityInDatabase() {
        return new MatchRuntimeException(MatchErrorCode.ENTITY_NOT_FOUND);
    }

    public static MatchRuntimeException noId() {
        return new MatchRuntimeException(MatchErrorCode.NO_ID);
    }

    public static MatchRuntimeException initError() {
        return new MatchRuntimeException(MatchErrorCode.INIT_ERROR);
    }

    public static MatchRuntimeException invalidDateRange() {
        return new MatchRuntimeException(MatchErrorCode.INVALID_DATE_RANGE);
    }

    public static MatchRuntimeException invalidSortField() {
        return new MatchRuntimeException(MatchErrorCode.INVALID_SORT_FIELD);
    }
}
