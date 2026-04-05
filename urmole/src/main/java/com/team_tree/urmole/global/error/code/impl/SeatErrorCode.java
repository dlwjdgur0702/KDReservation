package com.team_tree.urmole.global.error.code.impl;

import org.springframework.http.HttpStatus;

import com.team_tree.urmole.global.error.code.ErrorCode;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public enum SeatErrorCode implements ErrorCode {
    NOT_REGULAR_SEAT(HttpStatus.BAD_REQUEST, "seat type is not regular"),
    INVALID_ROW_NAME(HttpStatus.BAD_REQUEST, "invalid row name"),
    TRANSACTION_FAILED(HttpStatus.BAD_REQUEST, "transaction failed"),
    STATUS_INCORRECT(HttpStatus.BAD_REQUEST, "invalid seat status"),
    // 이미 선점된 좌석
    SEAT_ALREADY_LOCKED(HttpStatus.BAD_REQUEST, "seat already locked");

    private final HttpStatus status;
    private final String message;

}
