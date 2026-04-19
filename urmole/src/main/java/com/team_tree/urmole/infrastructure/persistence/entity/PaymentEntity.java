package com.team_tree.urmole.infrastructure.persistence.entity;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

import com.team_tree.urmole.domain.payment.model.PaymentStatus;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OneToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;
import lombok.AccessLevel;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "tbl_payments")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor
@Builder
public class PaymentEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true)
    private String paymentCode;    // 내부 관리용 결제 번호

    @Column(unique = true)
    private String impUid;         // PG사 결제 고유 번호 (결제 완료 후 업데이트 가능)

    @Column(unique = true, nullable = false)
    private String merchantUid;    // 예약 번호와 매핑 (reservation_code)

    @Column(nullable = false)
    private int amount;

    private String payMethod;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private PaymentStatus status;

    private LocalDateTime paidAt;

    // 예약 엔티티와 1:1 관계 설정
    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "reservation_id")
    private ReservationEntity reservation;

    // 환불 이력과의 1:N 관계 설정
    @OneToMany(mappedBy = "payment", cascade = CascadeType.ALL)
    @Builder.Default
    private final List<RefundEntity> refunds = new ArrayList<>();

    @Column(updatable = false)
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
        this.updatedAt = LocalDateTime.now();
    }

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = LocalDateTime.now();
    }

    // 결제 완료 시 상태 업데이트를 위한 메서드
    public void completePayment(String paymentCode, String impUid, String payMethod, LocalDateTime paidAt) {

        if (this.status == PaymentStatus.paid || this.paymentCode != null) {
        return; 
        }
        
        this.paymentCode = paymentCode;
        this.impUid = impUid;
        this.payMethod = payMethod;
        this.status = PaymentStatus.paid;
        this.paidAt = paidAt;
    }

    // 결재 상태 변경
    public void setStatus(PaymentStatus status) {
        this.status = status;
    }

    // 환불 완료 시 상태 업데이트를 위한 메서드
    public void markAsRefunded() {
        this.status = PaymentStatus.refunded;
    }
    
}
