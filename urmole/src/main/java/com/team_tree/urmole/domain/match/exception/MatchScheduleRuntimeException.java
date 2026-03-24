package com.team_tree.urmole.domain.match.exception;

import com.team_tree.urmole.global.error.code.ErrorCode;
import com.team_tree.urmole.global.error.code.impl.MatchScheduleErrorCode;

import lombok.Getter;

@Getter
public class MatchScheduleRuntimeException extends RuntimeException {
    private final ErrorCode errorCode;

    public MatchScheduleRuntimeException(MatchScheduleErrorCode errorCode) {
        super(errorCode.getMessage());
        this.errorCode = errorCode;
    }

    public static MatchScheduleRuntimeException notEnoughParameters() {
        return new MatchScheduleRuntimeException(MatchScheduleErrorCode.NOT_ENOUGH_PARAMETERS);
    }

    public static MatchScheduleRuntimeException SAME_TEAM_NOT_ALLOWED() {
        return new MatchScheduleRuntimeException(MatchScheduleErrorCode.SAME_TEAM_NOT_ALLOWED);
    }
}
