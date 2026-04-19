package com.team_tree.urmole.domain.reservation.exception;

import com.team_tree.urmole.global.error.code.ErrorCode;
import com.team_tree.urmole.global.error.exception.GlobalRuntimeException;

import lombok.Getter;

@Getter
public class ReservationRuntimeException extends GlobalRuntimeException {
    
    public ReservationRuntimeException(ErrorCode errorCode) {
        super(errorCode);
    }

    public static ReservationRuntimeException ALREADY_RESERVED() {
        return new ReservationRuntimeException(ReservationErrorCode.ALREADY_RESERVED);
    }

    public static ReservationRuntimeException EXCEEDED_MAX_TICKETS() {
        return new ReservationRuntimeException(ReservationErrorCode.EXCEEDED_MAX_TICKETS);
    }

    public static ReservationRuntimeException INVALID_MATCH_STATUS() {
        return new ReservationRuntimeException(ReservationErrorCode.INVALID_MATCH_STATUS);
    }

    public static ReservationRuntimeException RESERVATION_NOT_FOUND() {
        return new ReservationRuntimeException(ReservationErrorCode.RESERVATION_NOT_FOUND);
    }

    public static ReservationRuntimeException CANNOT_CANCEL() {
        return new ReservationRuntimeException(ReservationErrorCode.CANNOT_CANCEL);
    }

    public static ReservationRuntimeException LOCK_NOT_FOUND() {
        return new ReservationRuntimeException(ReservationErrorCode.LOCK_NOT_FOUND);
    }
}
