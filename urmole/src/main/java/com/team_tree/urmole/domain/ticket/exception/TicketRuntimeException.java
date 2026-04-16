package com.team_tree.urmole.domain.ticket.exception;

import com.team_tree.urmole.global.error.code.ErrorCode;
import com.team_tree.urmole.global.error.code.impl.TicketErrorCode;

import lombok.Getter;


@Getter
public class TicketRuntimeException extends RuntimeException {
    private final ErrorCode errorCode;

    public TicketRuntimeException(ErrorCode errorCode) {
        super(errorCode.getMessage());
        this.errorCode = errorCode;
    }

    public static TicketRuntimeException CAN_NOT_CREATE_QR() {
        return new TicketRuntimeException(TicketErrorCode.CAN_NOT_CREATE_QR);
    }

    public static TicketRuntimeException ALREADY_USED_TICKET() {
        return new TicketRuntimeException(TicketErrorCode.ALREADY_USED_TICKET);
    }

    public static TicketRuntimeException NOT_PAID_TICKET() {
        return new TicketRuntimeException(TicketErrorCode.NOT_PAID_TICKET);
    }

    public static TicketRuntimeException DATE_PASSED() {
        return new TicketRuntimeException(TicketErrorCode.DATE_PASSED);
    }
}
