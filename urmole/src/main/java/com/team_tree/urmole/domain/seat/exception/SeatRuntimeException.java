package com.team_tree.urmole.domain.seat.exception;

import com.team_tree.urmole.global.error.code.ErrorCode;
import com.team_tree.urmole.global.error.code.impl.SeatErrorCode;

import lombok.Getter;

@Getter
public class SeatRuntimeException extends RuntimeException {
    private final ErrorCode errorCode;

    public SeatRuntimeException(ErrorCode errorCode) {
        super(errorCode.getMessage());
        this.errorCode = errorCode;
    }

    public static SeatRuntimeException STATUS_INCORRECT() {
        return new SeatRuntimeException(SeatErrorCode.STATUS_INCORRECT);
    }

    public static SeatRuntimeException SEAT_ALREADY_LOCKED() {
        return new SeatRuntimeException(SeatErrorCode.SEAT_ALREADY_LOCKED);
    }

    public static SeatRuntimeException TRANSACTION_FAILED() {
        return new SeatRuntimeException(SeatErrorCode.TRANSACTION_FAILED);
    }

    public static SeatRuntimeException NOT_REGULAR_SEAT() {
        return new SeatRuntimeException(SeatErrorCode.NOT_REGULAR_SEAT);
    }

    public static SeatRuntimeException INVALID_ROW_NAME() {
        return new SeatRuntimeException(SeatErrorCode.INVALID_ROW_NAME);
    }
}
