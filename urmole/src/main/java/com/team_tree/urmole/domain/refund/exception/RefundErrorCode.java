package com.team_tree.urmole.domain.refund.exception;

import lombok.Getter;
import lombok.RequiredArgsConstructor;

@Getter
@RequiredArgsConstructor
public enum RefundErrorCode {
    RESERVATION_NOT_FOUND("해당 예약을 찾을 수 없습니다."),
    NOT_YOUR_RESERVATION("본인의 예약만 환불할 수 있습니다."),
    ALREADY_REFUNDED("이미 환불 처리가 완료된 예약입니다."),
    INVALID_RESERVATION_STATUS("결제 완료된 예약만 환불 신청이 가능합니다."),
    CANCELLATION_DEADLINE_PASSED("취소 마감 시간이 지났습니다."),
    IAMPORT_API_ERROR("결제 대행사(PG) 환불 처리에 실패했습니다."),
    SYSTEM_ERROR("시스템 오류로 인해 환불 처리에 실패했습니다.");

    private final String message;
}
