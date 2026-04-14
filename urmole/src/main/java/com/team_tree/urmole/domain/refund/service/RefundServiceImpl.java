// package com.team_tree.urmole.domain.refund.service;

// import com.siot.IamportRestClient.IamportClient;
// import com.siot.IamportRestClient.request.CancelData;
// import com.siot.IamportRestClient.response.IamportResponse;
// import com.siot.IamportRestClient.response.Payment;
// import com.team_tree.urmole.domain.payment.model.PaymentStatus;
// import com.team_tree.urmole.domain.refund.model.RefundCategory;
// import com.team_tree.urmole.domain.refund.model.RefundInfo;
// import com.team_tree.urmole.domain.refund.model.RefundStatus;
// import com.team_tree.urmole.domain.refund.model.RefundType;
// import com.team_tree.urmole.domain.refund.service.interfaces.RefundService;
// import com.team_tree.urmole.domain.reservation.model.ReservationStatus;
// import com.team_tree.urmole.infrastructure.persistence.entity.RefundEntity;
// import com.team_tree.urmole.infrastructure.persistence.entity.ReservationEntity;
// import com.team_tree.urmole.infrastructure.persistence.repository.RefundRepository;
// import com.team_tree.urmole.infrastructure.persistence.repository.ReservationRepository;
// import lombok.RequiredArgsConstructor;
// import lombok.extern.slf4j.Slf4j;

// import org.springframework.beans.factory.annotation.Qualifier;
// import org.springframework.stereotype.Service;
// import org.springframework.transaction.annotation.Transactional;

// import java.math.BigDecimal;
// import java.time.LocalDateTime;
// import java.util.List;

// @Service
// @RequiredArgsConstructor
// @Transactional(readOnly = true)
// @Slf4j
// public class RefundServiceImpl implements RefundService {

//     @Qualifier("portoneV2Secret")
//     private final String v2Secret;
//     private final RefundRepository refundRepository;
//     private final ReservationRepository reservationRepository;
//     private final RefundCalculator refundCalculator;

//     @Override
//     public RefundInfo getRefundPreview(Long reservationId, Long userId) {
//         ReservationEntity reservation = reservationRepository.findById(reservationId)
//                 .orElseThrow(() -> new RuntimeException("해당 예약을 찾을 수 없습니다."));

//         // [보안] 본인의 예약인지 확인
//         if (!reservation.getUser().getId().equals(userId)) {
//             throw new RuntimeException("본인의 예약만 환불 정보를 확인할 수 있습니다.");
//         }

//         return refundCalculator.calculate(reservation, LocalDateTime.now());
//     }

//     @Override
//     @Transactional
//     public RefundEntity refund(Long reservationId, Long userId, String reason) {
//         ReservationEntity reservation = reservationRepository.findById(reservationId)
//                 .orElseThrow(() -> new RuntimeException("해당 예약을 찾을 수 없습니다."));

//         // [보안] 본인의 예약인지 확인
//         if (!reservation.getUser().getId().equals(userId)) {
//             throw new RuntimeException("본인의 예약만 환불할 수 있습니다.");
//         }

//         // [상태 검증] 이미 환불되었거나 취소된 경우 방지
//         if (reservation.getStatus() == ReservationStatus.refunded) {
//             throw new RuntimeException("이미 환불 처리가 완료된 예약입니다.");
//         }
//         if (reservation.getStatus() != ReservationStatus.paid) {
//             throw new RuntimeException("결제 완료된 예약만 환불 신청이 가능합니다.");
//         }

//         // 1. 환불 금액 계산
//         RefundInfo refundInfo = refundCalculator.calculate(reservation, LocalDateTime.now());
        
//         // 2. 아임포트 환불 API 호출
//         CancelData cancelData = new CancelData(reservation.getPayment().getImpUid(), true, BigDecimal.valueOf(refundInfo.getRefundAmount()));
//         cancelData.setReason(reason);

//         try {
//             IamportResponse<Payment> response = iamportClient.cancelPaymentByImpUid(cancelData);
            
//             if (response.getCode() != 0) {
//                 log.error("아임포트 환불 실패 응답: {}", response.getMessage());
//                 throw new RuntimeException("결제 대행사(PG) 환불 처리에 실패했습니다: " + response.getMessage());
//             }

//             // 3. 환불 엔티티 생성 및 저장
//             RefundEntity refundEntity = RefundEntity.builder()
//                     .payment(reservation.getPayment())
//                     .originalAmount(refundInfo.getOriginalAmount())
//                     .feeAmount(refundInfo.getFeeAmount())
//                     .refundAmount(refundInfo.getRefundAmount())
//                     .appliedFeeRate(refundInfo.getAppliedFeeRate())
//                     .refundReason(reason)
//                     .status(RefundStatus.COMPLETED)
//                     .category(RefundCategory.GENERAL)
//                     .type(RefundType.FULL)
//                     .refundedAt(LocalDateTime.now())
//                     .receiptUrl(response.getResponse().getReceiptUrl())
//                     .build();

//             // 4. 상태 변경
//             reservation.setStatus(ReservationStatus.refunded);
//             reservation.getPayment().setStatus(PaymentStatus.refunded);

//             return refundRepository.save(refundEntity);

//         } catch (Exception e) {
//             log.error("환불 처리 중 예상치 못한 오류 발생: id={}, error={}", reservationId, e.getMessage());
//             throw new RuntimeException("시스템 오류로 인해 환불 처리를 완료하지 못했습니다. 잠시 후 다시 시도해 주세요.");
//         }
//     }

//     @Override
//     @Transactional
//     public void refundByMatchCancellation(Long matchScheduleId) {
//         // 일괄 환불 로직 구현 예정
//     }

//     @Override
//     public List<RefundEntity> getRefundHistory(Long paymentId) {
//         return refundRepository.findByPaymentId(paymentId);
//     }
// }
