package com.team_tree.urmole.domain.payment.service;

import java.time.LocalDateTime;
import java.util.UUID;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.team_tree.urmole.domain.payment.model.Payment;
import com.team_tree.urmole.domain.payment.model.PaymentStatus;
import com.team_tree.urmole.domain.payment.service.interfaces.PaymentService;
import com.team_tree.urmole.domain.reservation.model.ReservationStatus;
import com.team_tree.urmole.infrastructure.persistence.entity.PaymentEntity;
import com.team_tree.urmole.infrastructure.persistence.entity.ReservationEntity;
import com.team_tree.urmole.infrastructure.persistence.repository.PaymentRepository;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class PaymentServiceImpl implements PaymentService {

    private final PaymentRepository paymentRepository;
    
    @Transactional
    public void createPayment(ReservationEntity reservation, int amount){

        PaymentEntity paymentEntity = PaymentEntity.builder()
            .merchantUid(reservation.getReservation_code())
            .amount(amount)
            .status(PaymentStatus.ready)
            .reservation(reservation)
            .build();

        paymentRepository.save(paymentEntity);
    }

    
    public Payment getPaymentByMerchantUid(String merchantUid){

        PaymentEntity paymentEntity = paymentRepository.findByMerchantUid(merchantUid)
            .orElseThrow(() -> new RuntimeException("결제 정보를 찾을 수 없습니다."));

        return Payment.fromEntity(paymentEntity);

    }

    @Transactional
    public void updateStatus(String merchantUid, String impUid, String payMethod, String status){

        PaymentEntity paymentEntity = paymentRepository.findByMerchantUid(merchantUid)
            .orElseThrow(() -> new RuntimeException("결제 정보를 찾을 수 없습니다."));

            if (paymentEntity.getStatus() == PaymentStatus.paid) {
        log.info("[Payment] 이미 완료된 결제입니다. MerchantUid={}", merchantUid);
        return;
    }

        if("paid".equalsIgnoreCase(status)){
            String newPaymentCode = "HIT3-" + UUID.randomUUID().toString().substring(0, 12).toUpperCase();
            paymentEntity.completePayment(newPaymentCode, impUid, payMethod, LocalDateTime.now());
        } else if ("failed".equalsIgnoreCase(status)){
            paymentEntity.setStatus(PaymentStatus.failed);
        } else if ("cancelled".equalsIgnoreCase(status)){
            paymentEntity.setStatus(PaymentStatus.cancelled);
        } 
    }

    @Transactional
    public void refund(Long reservationId){
        

    }

    
}
