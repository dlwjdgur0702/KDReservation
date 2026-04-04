package com.team_tree.urmole.global.error.exception;

import com.team_tree.urmole.global.error.code.ErrorCode;
import com.team_tree.urmole.global.error.code.GlobalErrorCode;

import lombok.Getter;

@Getter
public class GlobalRuntimeException extends RuntimeException {
    private final ErrorCode errorCode;

    public GlobalRuntimeException(ErrorCode errorCode) {
        super(errorCode.getMessage());
        this.errorCode = errorCode;
    }

    public static GlobalRuntimeException NO_ID() {
        return new GlobalRuntimeException(GlobalErrorCode.NO_ID);
    }

    public static GlobalRuntimeException ENTITY_NOT_FOUND() {
        return new GlobalRuntimeException(GlobalErrorCode.ENTITY_NOT_FOUND);
    }

    public static GlobalRuntimeException DEL_FLAG_ON() {
        return new GlobalRuntimeException(GlobalErrorCode.DEL_FLAG_ON);
    }

    public static GlobalRuntimeException NOT_ENOUGH_PARAMETERS() {
        return new GlobalRuntimeException(GlobalErrorCode.NOT_ENOUGH_PARAMETERS);
    }

    public static GlobalRuntimeException NO_FILES() {
        return new GlobalRuntimeException(GlobalErrorCode.NO_FILES);
    }

    public static GlobalRuntimeException EMPTY_LIST() {
        return new GlobalRuntimeException(GlobalErrorCode.EMPTY_LIST);
    }
}
