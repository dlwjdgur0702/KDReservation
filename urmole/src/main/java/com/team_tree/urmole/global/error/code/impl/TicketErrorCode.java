package com.team_tree.urmole.global.error.code.impl;

import org.springframework.http.HttpStatus;

import com.team_tree.urmole.global.error.code.ErrorCode;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public enum TicketErrorCode implements ErrorCode {
    CAN_NOT_CREATE_QR(HttpStatus.INTERNAL_SERVER_ERROR, "QR 생성 실패"),
    NOT_PAID_TICKET(HttpStatus.BAD_REQUEST, "결제가 완료되지 않은 티켓입니다."),
    ALREADY_USED_TICKET(HttpStatus.BAD_REQUEST, "이미 사용된 티켓입니다."),
    DATE_PASSED(HttpStatus.BAD_REQUEST, "경기 날짜가 지났습니다.");
    private final HttpStatus status;
    private final String message;
}
