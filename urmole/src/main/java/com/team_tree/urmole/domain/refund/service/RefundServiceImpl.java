package com.team_tree.urmole.domain.refund.service;

import com.team_tree.urmole.application.service.payment.TossPaymentService;
import com.team_tree.urmole.domain.payment.model.PaymentStatus;
import com.team_tree.urmole.domain.refund.model.RefundCategory;
import com.team_tree.urmole.domain.refund.model.RefundInfo;
import com.team_tree.urmole.domain.refund.model.RefundStatus;
import com.team_tree.urmole.domain.refund.model.RefundType;
import com.team_tree.urmole.domain.refund.service.interfaces.RefundService;
import com.team_tree.urmole.domain.reservation.model.ReservationStatus;
import com.team_tree.urmole.infrastructure.payment.PortOneV2Client;
import com.team_tree.urmole.infrastructure.persistence.entity.RefundEntity;
import com.team_tree.urmole.infrastructure.persistence.entity.ReservationEntity;
import com.team_tree.urmole.infrastructure.persistence.repository.RefundRepository;
import com.team_tree.urmole.infrastructure.persistence.repository.ReservationRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
@Slf4j
public class RefundServiceImpl implements RefundService {

    private final PortOneV2Client portOneV2Client;
    private final TossPaymentService tossPaymentService;
    private final RefundRepository refundRepository;
    private final ReservationRepository reservationRepository;
    private final RefundCalculator refundCalculator;

    @Override
    public RefundInfo getRefundPreview(Long reservationId, Long userId) {
        ReservationEntity reservation = reservationRepository.findById(reservationId)
                .orElseThrow(() -> new RuntimeException("해당 예약을 찾을 수 없습니다."));

        if (!reservation.getUser().getId().equals(userId)) {
            throw new RuntimeException("본인의 예약만 환불 정보를 확인할 수 있습니다.");
        }

        return refundCalculator.calculate(reservation, LocalDateTime.now());
    }

    @Override
    @Transactional
    public RefundEntity refund(Long reservationId, Long userId, String reason) {
        ReservationEntity reservation = reservationRepository.findById(reservationId)
                .orElseThrow(() -> new RuntimeException("해당 예약을 찾을 수 없습니다."));

        if (!reservation.getUser().getId().equals(userId)) {
            throw new RuntimeException("본인의 예약만 환불할 수 있습니다.");
        }

        if (reservation.getStatus() == ReservationStatus.refunded) {
            throw new RuntimeException("이미 환불 처리가 완료된 예약입니다.");
        }
        if (reservation.getStatus() != ReservationStatus.paid) {
            throw new RuntimeException("결제 완료된 예약만 환불 신청이 가능합니다.");
        }

        RefundInfo refundInfo = refundCalculator.calculate(reservation, LocalDateTime.now());
        String payMethod = reservation.getPayment() != null ? reservation.getPayment().getPayMethod() : "NULL";
        log.info("환불 대상 결제 수단 확인(Value): '{}'", payMethod);
        
        try {
            if (payMethod != null && payMethod.toLowerCase().contains("toss")) {
                log.info("토스 결제 취소 진입");
                tossPaymentService.cancelPayment(reservation.getPayment().getImpUid(), reason, refundInfo.getRefundAmount());
            } else {
                log.info("포트원 결제 취소 진입");
                portOneV2Client.cancelPayment(reservation.getPayment().getImpUid(), reason);
            }

            RefundEntity refundEntity = RefundEntity.builder()
                    .payment(reservation.getPayment())
                    .originalAmount(refundInfo.getOriginalAmount())
                    .feeAmount(refundInfo.getFeeAmount())
                    .refundAmount(refundInfo.getRefundAmount())
                    .appliedFeeRate(refundInfo.getAppliedFeeRate())
                    .refundReason(reason)
                    .status(RefundStatus.COMPLETED)
                    .category(RefundCategory.GENERAL)
                    .type(RefundType.FULL)
                    .refundedAt(LocalDateTime.now())
                    .build();

            reservation.setStatus(ReservationStatus.refunded);
            reservation.getPayment().setStatus(PaymentStatus.refunded);
            reservation.releaseSeats();

            return refundRepository.save(refundEntity);

        } catch (Exception e) {
            log.error("환불 처리 중 오류 발생: id={}, error={}", reservationId, e.getMessage());
            throw new RuntimeException("환불 처리를 완료하지 못했습니다: " + e.getMessage());
        }
    }

    @Override
    @Transactional
    public void refundByMatchCancellation(Long matchScheduleId) {
        log.info("[Bulk Refund] 경기 취소로 인한 일괄 환불 시작: MatchScheduleId={}", matchScheduleId);
        
        List<ReservationEntity> paidReservations = reservationRepository.findByMatchScheduleEntityIdAndStatus(matchScheduleId, ReservationStatus.paid);
        
        if (paidReservations.isEmpty()) {
            log.info("[Bulk Refund] 환불 대상 예약이 없습니다.");
            return;
        }

        String reason = "경기 취소로 인한 일괄 환불";
        int successCount = 0;
        int failureCount = 0;

        for (ReservationEntity reservation : paidReservations) {
            try {
                String payMethod = reservation.getPayment() != null ? reservation.getPayment().getPayMethod() : "NULL";
                int refundAmount = reservation.getTotal_amount(); // 100% 환불

                if (payMethod != null && payMethod.toLowerCase().contains("toss")) {
                    tossPaymentService.cancelPayment(reservation.getPayment().getImpUid(), reason, refundAmount);
                } else {
                    portOneV2Client.cancelPayment(reservation.getPayment().getImpUid(), reason);
                }

                RefundEntity refundEntity = RefundEntity.builder()
                        .payment(reservation.getPayment())
                        .originalAmount(refundAmount)
                        .feeAmount(0)
                        .refundAmount(refundAmount)
                        .appliedFeeRate(0.0)
                        .refundReason(reason)
                        .status(RefundStatus.COMPLETED)
                        .category(RefundCategory.RAIN) // 우천/경기 취소 카테고리
                        .type(RefundType.FULL)
                        .refundedAt(LocalDateTime.now())
                        .build();

                reservation.setStatus(ReservationStatus.refunded);
                reservation.getPayment().setStatus(PaymentStatus.refunded);
                reservation.releaseSeats();
                
                refundRepository.save(refundEntity);
                successCount++;
            } catch (Exception e) {
                log.error("[Bulk Refund] 예약 ID {} 환불 실패: {}", reservation.getId(), e.getMessage());
                failureCount++;
            }
        }
        
        log.info("[Bulk Refund] 일괄 환불 완료: 성공 {}, 실패 {}", successCount, failureCount);
    }

    @Override
    public List<RefundEntity> getRefundHistory(Long paymentId) {
        return refundRepository.findByPaymentId(paymentId);
    }
}
