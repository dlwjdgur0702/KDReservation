package com.team_tree.urmole.domain.payment.service.interfaces;

import com.team_tree.urmole.domain.payment.model.Payment;
import com.team_tree.urmole.infrastructure.persistence.entity.ReservationEntity;

public interface PaymentService {
    
    // 1. 초기 결제 정보 생성 (READY 상태)
    void createPayment(ReservationEntity reservation, int amount);

    // 2. 결제 상세 조회 (결제 번호 기준)
    Payment getPaymentByMerchantUid(String merchantUid);

    // 3. 결제 상태 업데이트 (성공/실패/취소)
    void updateStatus(String merchantUid, String impUid, String payMethod, String status);

    // 4. 환불 처리 (외부 API 연동 필요)
    void refund(Long reservationId);
    
}
