package com.team_tree.urmole.infrastructure.persistence.entity;

import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import com.team_tree.urmole.domain.refund.model.RefundCategory;
import com.team_tree.urmole.domain.refund.model.RefundStatus;
import com.team_tree.urmole.domain.refund.model.RefundType;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EntityListeners;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.AccessLevel;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Entity
@Table(name = "tbl_refunds")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor
@Builder
@EntityListeners(AuditingEntityListener.class)
public class RefundEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "payment_id")
    private PaymentEntity payment;

    @Column(nullable = false)
    private int originalAmount;  // 원금

    @Column(nullable = false)
    private int feeAmount;       // 수수료

    @Column(nullable = false)
    private int refundAmount;    // 실제 환불액

    @Column(nullable = false)
    private double appliedFeeRate; // 적용된 수수료율 (기록용)

    private String refundReason;   // 환불 사유

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private RefundStatus status;   // REQUESTED, COMPLETED, FAILED

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private RefundCategory category; // GENERAL, RAIN, MATCH_CANCELLED

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private RefundType type;       // FULL, PARTIAL

    @CreatedDate
    @Column(updatable = false)
    private LocalDateTime createdAt;

    @LastModifiedDate
    private LocalDateTime updatedAt;

    private LocalDateTime refundedAt; // 환불 완료 시각

    private String receiptUrl;     // 아임포트 취소 영수증 URL

    // 상태 변경 편의 메서드
    public void complete(String receiptUrl) {
        this.status = RefundStatus.COMPLETED;
        this.refundedAt = LocalDateTime.now();
        this.receiptUrl = receiptUrl;
    }

    public void fail() {
        this.status = RefundStatus.FAILED;
    }
}
