// package com.team_tree.urmole.domain.refund.service;

// import com.team_tree.urmole.domain.payment.model.PaymentStatus;
// import com.team_tree.urmole.domain.refund.model.RefundCategory;
// import com.team_tree.urmole.domain.refund.model.RefundStatus;
// import com.team_tree.urmole.domain.refund.model.RefundType;
// import com.team_tree.urmole.infrastructure.persistence.entity.PaymentEntity;
// import com.team_tree.urmole.infrastructure.persistence.entity.RefundEntity;
// import com.team_tree.urmole.infrastructure.persistence.entity.ReservationEntity;
// import com.team_tree.urmole.infrastructure.persistence.repository.PaymentRepository;
// import com.team_tree.urmole.infrastructure.persistence.repository.RefundRepository;
// import lombok.RequiredArgsConstructor;
// import lombok.extern.slf4j.Slf4j;
// import org.springframework.stereotype.Service;
// import org.springframework.transaction.annotation.Transactional;

// import java.util.NoSuchElementException;

// @Slf4j
// @Service
// @RequiredArgsConstructor
// @Transactional(readOnly = true)
// public class RefundService {

//     private final PaymentRepository paymentRepository;
//     private final RefundRepository refundRepository;

//     /**
//      * 환불 요청 처리 (비즈니스 로직)
//      *
//      * @param merchantUid  예약 번호 (tbl_payments.merchant_uid)
//      * @param refundAmount 환불 요청 금액
//      * @param reason       환불 사유
//      * @return 생성된 RefundEntity의 ID
//      */
//     @Transactional
//     public Long processRefund(String merchantUid, int refundAmount, String reason) {
//         log.info("Processing refund for merchantUid: {}, amount: {}", merchantUid, refundAmount);

//         // 1. 결제 내역 조회 (merchantUid 기반)
//         PaymentEntity payment = paymentRepository.findByMerchantUid(merchantUid)
//                 .orElseThrow(() -> new NoSuchElementException("결제 내역을 찾을 수 없습니다. merchantUid: " + merchantUid));

//         // 2. 환불 가능 상태 검증 (이미 결제 완료된 상태여야 함)
//         if (payment.getStatus() != PaymentStatus.paid) {
//             log.error("Refund failed: Payment status is {}, not 'paid'. merchantUid: {}", payment.getStatus(), merchantUid);
//             throw new IllegalStateException("결제 완료된 건만 환불이 가능합니다. 현재 상태: " + payment.getStatus());
//         }

//         // 3. RefundEntity 생성 및 초기화 (REQUESTED 상태)
//         // TODO: 경기 관람일 등에 따른 수수료율 계산 정책(RefundPolicy) 적용 필요
//         RefundEntity refund = RefundEntity.builder()
//                 .payment(payment)
//                 .originalAmount(payment.getAmount())
//                 .feeAmount(0) // 현재는 수수료 0으로 설정
//                 .refundAmount(refundAmount)
//                 .appliedFeeRate(0.0)
//                 .refundReason(reason)
//                 .status(RefundStatus.REQUESTED)
//                 .category(RefundCategory.GENERAL)
//                 .type(payment.getAmount() == refundAmount ? RefundType.FULL : RefundType.PARTIAL)
//                 .build();

//         refundRepository.save(refund);

//         // 4. 외부 결제 API 호출 (아임포트/포트원 등) - 현재는 성공 가정 (MOCK)
//         // 실제 운영 시에는 여기서 RestTemplate/FeignClient 등을 사용해 외부 연동 수행
//         String receiptUrl = "https://mock-receipt-url.com/" + merchantUid;
//         log.info("External refund request successful. receiptUrl: {}", receiptUrl);

//         // 5. 엔티티 상태 일괄 업데이트
//         // 5-1. 환불 엔티티 완료 처리
//         refund.complete(receiptUrl);

//         // 5-2. 결제 엔티티 상태 변경 (refunded)
//         payment.markAsRefunded();

//         // 5-3. 예약 엔티티 상태 변경 및 좌석 해제
//         ReservationEntity reservation = payment.getReservation();
//         if (reservation != null) {
//             reservation.markAsRefunded();
//             reservation.releaseSeats(); // 좌석 해제 로직 호출
//             log.info("Reservation status updated to 'refunded' and seats released for reservation_code: {}", 
//                     reservation.getReservation_code());
//         }

//         log.info("Refund process completed successfully for merchantUid: {}", merchantUid);
//         return refund.getId();
//     }
// }
