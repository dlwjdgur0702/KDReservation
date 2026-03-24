package com.team_tree.urmole.global.error.exception;

import com.team_tree.urmole.global.error.code.ErrorCode;

import lombok.Getter;

@Getter
public class CustomJWTException extends RuntimeException{
    private ErrorCode errorCode;

    public CustomJWTException(ErrorCode errorCode){
        super(errorCode.getMessage());
        this.errorCode = errorCode;
    }

    
}
