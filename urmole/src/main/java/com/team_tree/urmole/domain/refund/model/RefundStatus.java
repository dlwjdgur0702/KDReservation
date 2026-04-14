package com.team_tree.urmole.domain.refund.model;

import lombok.Getter;
import lombok.RequiredArgsConstructor;

@Getter
@RequiredArgsConstructor
public enum RefundStatus {
    REQUESTED("환불 요청됨"),
    COMPLETED("환불 완료"),
    FAILED("환불 실패");

    private final String description;
}
