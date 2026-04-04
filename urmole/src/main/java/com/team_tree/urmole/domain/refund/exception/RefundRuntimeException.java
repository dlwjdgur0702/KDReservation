package com.team_tree.urmole.domain.refund.exception;

import lombok.Getter;

@Getter
public class RefundRuntimeException extends RuntimeException {
    private final RefundErrorCode errorCode;

    public RefundRuntimeException(RefundErrorCode errorCode) {
        super(errorCode.getMessage());
        this.errorCode = errorCode;
    }

    public RefundRuntimeException(RefundErrorCode errorCode, String detailMessage) {
        super(errorCode.getMessage() + " : " + detailMessage);
        this.errorCode = errorCode;
    }
}
