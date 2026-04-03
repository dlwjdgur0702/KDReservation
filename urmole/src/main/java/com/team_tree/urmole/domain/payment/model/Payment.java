package com.team_tree.urmole.domain.payment.model;

import java.time.LocalDateTime;

import com.team_tree.urmole.infrastructure.persistence.entity.PaymentEntity;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class Payment {

    private Long id;
    private String paymentCode;      // 우리 시스템에서 관리하는 결제 고유 번호
    private String impUid;           // PG사(포트원 등)에서 발급한 결제 고유 번호 (검증 및 환불 시 필수)
    private String merchantUid;      // 우리 시스템의 예약 번호 (Reservation의 reservation_code와 매핑)
    private int amount;              // 결제 금액
    private String payMethod;        // 결제 수단 (card, trans, vbank 등)
    private PaymentStatus status;    // 결제 상태
    private LocalDateTime paidAt;    // 결제 완료 시점

    private Long reservationId;      // 연관된 예약 ID

    @Builder.Default
    private LocalDateTime createdAt = LocalDateTime.now();
    @Builder.Default
    private LocalDateTime updatedAt = LocalDateTime.now();

    public static Payment fromEntity(PaymentEntity entity) {

        return Payment.builder()
                .id(entity.getId())
                .paymentCode(entity.getPaymentCode())
                .impUid(entity.getImpUid())
                .merchantUid(entity.getMerchantUid())
                .amount(entity.getAmount())
                .payMethod(entity.getPayMethod())
                .status(entity.getStatus())
                .paidAt(entity.getPaidAt() != null ? entity.getPaidAt() : LocalDateTime.now())
                .reservationId(entity.getReservation().getId())
                .build();
    }

}
