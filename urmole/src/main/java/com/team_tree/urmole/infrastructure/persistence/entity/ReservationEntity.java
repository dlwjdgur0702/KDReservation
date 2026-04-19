package com.team_tree.urmole.infrastructure.persistence.entity;

import java.time.LocalDateTime;
import java.util.List;

import org.hibernate.annotations.BatchSize;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import com.team_tree.urmole.domain.reservation.model.ReservationStatus;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EntityListeners;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OneToOne;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Entity
@Getter
@AllArgsConstructor
@NoArgsConstructor
@Table(name = "tbl_reservation", uniqueConstraints = {
    @UniqueConstraint(
        name = "uk_reservation_code",
        columnNames = {"reservation_code"}
    )
})
@Builder
@EntityListeners(AuditingEntityListener.class)
public class ReservationEntity {

    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Id
    private Long id;
    
    private int total_amount;

    @Enumerated(EnumType.STRING)
    private ReservationStatus status;

    private LocalDateTime expiresAt;

    private String reservation_code;

    @CreatedDate
    @Column(updatable = false)
    private LocalDateTime createdAt;

    @LastModifiedDate
    private LocalDateTime updatedAt;

    @ManyToOne
    private UsersEntity user;

    @ManyToOne
    private MatchScheduleEntity matchScheduleEntity;

    @BatchSize(size = 100)
    @OneToMany(mappedBy = "reservation")
    // @org.hibernate.annotations.BatchSize(size = 100)
    private List<ScheduleSeatEntity> scheduleSeats;

    @OneToOne(mappedBy = "reservation")
    private PaymentEntity payment;

    // == 상태 변경 메서드 == //
    public void setStatus(ReservationStatus status) {
        this.status = status;
    }
    public void setTotal_amount(int total_amount) {
        this.total_amount = total_amount;
    }
    /**
     * 결제 완료 처리
     */
    public void completePayment() {
        this.status = ReservationStatus.paid;
    }

    /**
     * 예약 취소 처리 (결제 전 취소 등)
     */
    public void cancel() {
        this.status = ReservationStatus.cancelled;
    }

    /**
     * 환불 완료 처리
     */
    public void markAsRefunded() {
        this.status = ReservationStatus.refunded;
    }

    /**
     * 결제 기한 만료 처리
     */
    public void expire() {
        this.status = ReservationStatus.expired;
    }

    /**
     * 결제 실패 처리
     */
    public void fail() {
        this.status = ReservationStatus.failed;
    }

    /**
     * 예약 취소/환불 시 점유했던 좌석들을 해제
     */
    public void releaseSeats() {
        if (this.scheduleSeats != null) {
            // 각 좌석 엔티티에서 예약 참조 제거
            this.scheduleSeats.forEach(seat -> seat.cancelReservation());
            // 예약 엔티티 내의 리스트 비움
            this.scheduleSeats.clear();
        }
    }
}
