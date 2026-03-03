package com.team_tree.urmole.domain.team.exception;

import com.team_tree.urmole.global.error.code.ErrorCode;
import com.team_tree.urmole.global.error.code.impl.TeamErrorCode;

import lombok.Getter;

@Getter
public class TeamRuntimeException extends RuntimeException {
    private final ErrorCode errorCode;

    public TeamRuntimeException(ErrorCode errorCode) {
        super(errorCode.getMessage());
        this.errorCode = errorCode;
    }

    public static TeamRuntimeException noEntityInDatabase() {
        return new TeamRuntimeException(TeamErrorCode.ENTITY_NOT_FOUND);
    }

    public static TeamRuntimeException noId() {
        return new TeamRuntimeException(TeamErrorCode.NO_ID);
    }

    public static TeamRuntimeException initError() {
        return new TeamRuntimeException(TeamErrorCode.INIT_ERROR);
    }
}
