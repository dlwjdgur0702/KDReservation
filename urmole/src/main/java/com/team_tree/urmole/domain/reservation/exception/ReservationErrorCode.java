package com.team_tree.urmole.domain.reservation.exception;

import org.springframework.http.HttpStatus;

import com.team_tree.urmole.global.error.code.ErrorCode;

import lombok.Getter;
import lombok.RequiredArgsConstructor;

@Getter
@RequiredArgsConstructor
public enum ReservationErrorCode implements ErrorCode {

    RESERVATION_NOT_FOUND(HttpStatus.NOT_FOUND, "RES001", "해당 예약을 찾을 수 없습니다."),
    ALREADY_RESERVED(HttpStatus.BAD_REQUEST, "RES002", "이미 예약되었거나 진행 중인 좌석입니다."),
    EXCEEDED_MAX_TICKETS(HttpStatus.BAD_REQUEST, "RES003", "1인당 최대 예매 수량을 초과하였습니다."),
    INVALID_MATCH_STATUS(HttpStatus.BAD_REQUEST, "RES004", "현재 예매 가능한 경기 상태가 아닙니다."),
    LOCK_NOT_FOUND(HttpStatus.BAD_REQUEST, "RES006", "좌석이 선점된 상태가 아닙니다."),
    CANNOT_CANCEL(HttpStatus.BAD_REQUEST, "RES005", "취소 가능한 예약 상태가 아닙니다.");

    private final HttpStatus status;
    private final String code;
    private final String message;
}
