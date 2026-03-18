package com.team_tree.urmole.domain.team.exception;

import com.team_tree.urmole.global.error.code.ErrorCode;

import lombok.Getter;

@Getter
public class TeamRuntimeException extends RuntimeException {
    private final ErrorCode errorCode;

    public TeamRuntimeException(ErrorCode errorCode) {
        super(errorCode.getMessage());
        this.errorCode = errorCode;
    }
}
