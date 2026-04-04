package com.team_tree.urmole.domain.refund.model;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class RefundInfo {
    private final int originalAmount;  // 결제 원금
    private final int feeAmount;       // 수수료 금액
    private final int refundAmount;    // 최종 환불 예정액
    private final double appliedFeeRate; // 적용된 수수료율
}
