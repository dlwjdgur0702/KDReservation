package com.team_tree.urmole.domain.refund.service;

import com.team_tree.urmole.domain.refund.model.RefundInfo;
import com.team_tree.urmole.infrastructure.persistence.entity.ReservationEntity;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;

@Component
@RequiredArgsConstructor
public class RefundCalculator {

    private final RefundPolicy refundPolicy;

    /**
     * 일반 취소에 대한 환불 정보를 계산합니다.
     */
    public RefundInfo calculate(ReservationEntity reservation, LocalDateTime now) {
        LocalDateTime bookingTime = reservation.getCreatedAt();
        // 경기 시작 시각
        LocalDateTime gameTime = reservation.getMatchScheduleEntity().getMatchDate(); 
        int totalAmount = reservation.getTotal_amount();

        double feeRate = refundPolicy.calculateFeeRate(bookingTime, gameTime, now);
        
        int feeAmount = (int) (totalAmount * feeRate);
        int refundAmount = totalAmount - feeAmount;

        return new RefundInfo(totalAmount, feeAmount, refundAmount, feeRate);
    }

    /**
     * 우천 취소 전용 (100% 환불)
     */
    public RefundInfo calculateForRain(ReservationEntity reservation) {
        int totalAmount = reservation.getTotal_amount();
        return new RefundInfo(totalAmount, 0, totalAmount, 0.0);
    }
}
