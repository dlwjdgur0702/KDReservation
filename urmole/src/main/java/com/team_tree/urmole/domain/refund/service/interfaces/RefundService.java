package com.team_tree.urmole.domain.refund.service.interfaces;

import com.team_tree.urmole.domain.refund.model.RefundInfo;
import com.team_tree.urmole.infrastructure.persistence.entity.RefundEntity;

import java.util.List;

public interface RefundService {
    /**
     * 환불 가능 정보 조회 (사용자 검증 포함)
     */
    RefundInfo getRefundPreview(Long reservationId, Long userId);

    /**
     * 일반 환불 실행 (사용자 검증 포함)
     */
    RefundEntity refund(Long reservationId, Long userId, String reason);

    /**
     * 우천 취소/경기 취소에 따른 일괄 환불 실행 (관리자/시스템)
     */
    void refundByMatchCancellation(Long matchScheduleId);

    /**
     * 환불 이력 조회
     */
    List<RefundEntity> getRefundHistory(Long paymentId);
}
