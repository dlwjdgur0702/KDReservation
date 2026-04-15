package com.team_tree.urmole.domain.payment.service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.team_tree.urmole.domain.payment.model.Payment;
import com.team_tree.urmole.domain.payment.model.PaymentStatus;
import com.team_tree.urmole.domain.payment.service.interfaces.PaymentService;
import com.team_tree.urmole.domain.reservation.model.ReservationStatus;
import com.team_tree.urmole.infrastructure.messaging.producer.PaymentSoldEventProducer;
import com.team_tree.urmole.infrastructure.persistence.entity.PaymentEntity;
import com.team_tree.urmole.infrastructure.persistence.entity.ReservationEntity;
import com.team_tree.urmole.infrastructure.persistence.entity.ScheduleSeatEntity;
import com.team_tree.urmole.infrastructure.persistence.repository.PaymentRepository;
import com.team_tree.urmole.infrastructure.persistence.repository.ScheduleSeatRepository;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class PaymentServiceImpl implements PaymentService {

    private final PaymentRepository paymentRepository;
    private final ScheduleSeatRepository scheduleSeatRepository;
    private final PaymentSoldEventProducer paymentSoldEventProducer;
    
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

            // 결제 완료 상태인 경우 Kafka 이벤트 발행
            if (paymentEntity.getStatus() == PaymentStatus.paid) {
                publishPaymentSoldEvents(paymentEntity.getReservation());
            }
        } else if ("failed".equalsIgnoreCase(status)){
            paymentEntity.setStatus(PaymentStatus.failed);
        } else if ("cancelled".equalsIgnoreCase(status)){
            paymentEntity.setStatus(PaymentStatus.cancelled);
        } 
    }

    @Transactional
    public void refund(Long reservationId){


    }

    private void publishPaymentSoldEvents(ReservationEntity reservation) {
        List<ScheduleSeatEntity> scheduleSeats = scheduleSeatRepository
            .findByReservation(reservation);

        for (ScheduleSeatEntity ss : scheduleSeats) {
            paymentSoldEventProducer.sendPaymentSoldEvent(
                reservation.getId(),
                ss.getMatchSchedule().getId(),
                ss.getSeat().getSection().getId(),
                ss.getSeat().getId()
            );
        }
    }

}
