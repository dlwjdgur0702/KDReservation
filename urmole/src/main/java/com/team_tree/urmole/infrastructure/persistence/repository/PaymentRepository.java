package com.team_tree.urmole.infrastructure.persistence.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.team_tree.urmole.infrastructure.persistence.entity.PaymentEntity;
import com.team_tree.urmole.infrastructure.persistence.entity.ReservationEntity;

public interface PaymentRepository extends JpaRepository<PaymentEntity, Long>{

    // 예약 번호(merchant_uid)로 결제 정보를 찾기 위해 필요
    Optional<PaymentEntity> findByMerchantUid(String merchantUid);
    
    // PG사 고유 번호로 찾기 (환불 등 처리 시 필요)
    Optional<PaymentEntity> findByImpUid(String impUid);

    Optional<PaymentEntity> findByReservation(ReservationEntity reservation);

}
