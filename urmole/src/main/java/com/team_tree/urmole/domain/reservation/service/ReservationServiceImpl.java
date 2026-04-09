package com.team_tree.urmole.domain.reservation.service;

import java.io.IOException;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.siot.IamportRestClient.IamportClient;
import com.siot.IamportRestClient.exception.IamportResponseException;
import com.siot.IamportRestClient.response.IamportResponse;
import com.team_tree.urmole.domain.match.model.MatchScheduleStatus;
import com.team_tree.urmole.domain.payment.model.PaymentStatus;
import com.team_tree.urmole.domain.reservation.exception.ReservationRuntimeException;
import com.team_tree.urmole.domain.reservation.model.Reservation;
import com.team_tree.urmole.domain.reservation.model.ReservationStatus;
import com.team_tree.urmole.domain.reservation.service.interfaces.ReservationService;
import com.team_tree.urmole.infrastructure.persistence.entity.MatchScheduleEntity;
import com.team_tree.urmole.infrastructure.persistence.entity.PaymentEntity;
import com.team_tree.urmole.infrastructure.persistence.entity.ReservationEntity;
import com.team_tree.urmole.infrastructure.persistence.entity.ScheduleSeatEntity;
import com.team_tree.urmole.infrastructure.persistence.entity.UsersEntity;
import com.team_tree.urmole.infrastructure.persistence.repository.MatchScheduleRepository;
import com.team_tree.urmole.infrastructure.persistence.repository.PaymentRepository;
import com.team_tree.urmole.infrastructure.persistence.repository.ReservationRepository;
import com.team_tree.urmole.infrastructure.persistence.repository.ScheduleSeatRepository;
import com.team_tree.urmole.infrastructure.persistence.repository.UsersRepository;
import com.team_tree.urmole.interfaces.dto.request.reservation.ReservationRequestDTO;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class ReservationServiceImpl implements ReservationService {

    private final ReservationRepository reservationRepository;
    private final UsersRepository usersRepository;
    private final MatchScheduleRepository matchScheduleRepository;
    private final ScheduleSeatRepository scheduleSeatRepository;
    private final PaymentRepository paymentRepository;
    private final IamportClient iamportClient;


    private static final int MAX_TICKETS_PER_MATCH = 4; // 1인당 최대 4매 제한 *수정 가능*

    @Override
    @Transactional
    public Reservation create(ReservationRequestDTO request) {
        // 1. 유저 및 스케줄 확인
        UsersEntity user = usersRepository.findById(request.getUserId())
                .orElseThrow(() -> new RuntimeException("해당 유저를 찾을 수 없습니다."));

        MatchScheduleEntity matchSchedule = matchScheduleRepository.findById(request.getScheduleId())
                .orElseThrow(() -> new RuntimeException("해당 매치 스케쥴을 찾을 수 없습니다."));

        // 경기 일정 상태 체크 (예매 가능 상태인지)
        if (matchSchedule.getStatus() != MatchScheduleStatus.playBefore) {
            throw ReservationRuntimeException.INVALID_MATCH_STATUS();
        }

        // 1인당 최대 예매 수량 체크
        long existingCount = scheduleSeatRepository.countByMatchScheduleIdAndUsersId(request.getScheduleId(), request.getUserId());
        if (existingCount + request.getSeatIds().size() > MAX_TICKETS_PER_MATCH) {
            throw ReservationRuntimeException.EXCEEDED_MAX_TICKETS();
        }

        // 2. 해당 좌석들이 존재하는지 및 이미 예약되었는지 DB 확인 (Double Check)
        List<ScheduleSeatEntity> scheduleSeats = scheduleSeatRepository.findByMatchScheduleIdAndSeatIdIn(request.getScheduleId(), request.getSeatIds());
        
        if (scheduleSeats.size() != request.getSeatIds().size()) {
            throw new RuntimeException("일부 좌석이 해당 경기 일정에 존재하지 않거나 찾을 수 없습니다.");
        }

        int totalAmount = 0;
        for (ScheduleSeatEntity ss : scheduleSeats) {
            if (ss.getReservation() != null) {
                throw ReservationRuntimeException.ALREADY_RESERVED();
            }
            // 가격 합산 (구역별 가격)
            Integer seatPrice = ss.getSeat().getSection().getPrice();
            if (seatPrice != null) {
                totalAmount += seatPrice;
            }
        }

        // 3. 예약 번호 생성
        String reservationCode = "KDHIT-" + UUID.randomUUID().toString().substring(0, 12).toUpperCase();

        // 4. 예약 엔티티 생성
        ReservationEntity reservationEntity = ReservationEntity.builder()
                .user(user)
                .matchScheduleEntity(matchSchedule)
                .reservation_code(reservationCode)
                .status(ReservationStatus.pending) // 초기 상태: 예약됨(결제대기)
                .expiresAt(LocalDateTime.now().plusMinutes(10)) // 10분 내 미결제 시 만료
                .total_amount(totalAmount) 
                .build();

        ReservationEntity savedReservation = reservationRepository.save(reservationEntity);

        // 5. ScheduleSeatEntity에 예약 정보 업데이트
        for (ScheduleSeatEntity ss : scheduleSeats) {
            ss.setReservation(savedReservation);
            ss.setUsers(user);
        }
        scheduleSeatRepository.saveAll(scheduleSeats);

        PaymentEntity paymentEntity = PaymentEntity.builder()
        .paymentCode("PAY-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase())
        .merchantUid(reservationCode) // 예약 코드와 동일하게 설정
        .amount(totalAmount)
        .status(PaymentStatus.ready) // 아까 만든 Enum 사용
        .reservation(savedReservation)
        .build();

        paymentRepository.save(paymentEntity);

        // 6. 알림 전송 (Placeholder)
        notifyReservation(Reservation.fromEntity(savedReservation));

        return Reservation.fromEntity(savedReservation);
    }

    @Override
    @Transactional
    public Reservation confirmPayment(Long reservationId, Long userId, String impUid, String payMethod) {
        ReservationEntity reservation = reservationRepository.findById(reservationId)
                .orElseThrow(ReservationRuntimeException::RESERVATION_NOT_FOUND);

        return processConfirmPayment(reservation, userId, impUid, payMethod);
    }

    @Override
    @Transactional
    public Reservation confirmPaymentByCode(String reservationCode, Long userId, String impUid, String payMethod) {
        ReservationEntity reservation = reservationRepository.findByReservationCode(reservationCode)
                .orElseThrow(ReservationRuntimeException::RESERVATION_NOT_FOUND);

        return processConfirmPayment(reservation, userId, impUid, payMethod);
    }

    private Reservation processConfirmPayment(ReservationEntity reservation, Long userId, String impUid, String payMethod) {
        PaymentEntity payment = paymentRepository.findByReservation(reservation)
            .orElseThrow(() -> new RuntimeException("결제 정보를 찾을 수 없습니다."));

        // 토스 결제(TossPayments 직접 연동)와 포트원 연동을 구분합니다.
        if (payMethod.equals("toss")) {
            // 토스 전용 검증 로직 (여기서는 간단히 처리하고, 실제로는 토스 API 호출 필요)
            log.info("[Payment] 토스 결제 검증 시작 - OrderId: {}, Key: {}", reservation.getReservation_code(), impUid);
            payment.completePayment(impUid, payMethod, LocalDateTime.now());
            reservation.setStatus(ReservationStatus.paid);
        } else {
            // 포트원 검증
            try {
                IamportResponse<com.siot.IamportRestClient.response.Payment> paymentResponse = iamportClient.paymentByImpUid(impUid);
                com.siot.IamportRestClient.response.Payment paymentInfo = paymentResponse.getResponse();
                
                if(paymentInfo.getAmount().intValue() != reservation.getTotal_amount()){
                    throw new RuntimeException("결제 금액이 일치하지 않습니다.");
                }

                payment.completePayment(impUid, payMethod, LocalDateTime.now());
                reservation.setStatus(ReservationStatus.paid);
            } catch (IamportResponseException | IOException e) {
                throw new RuntimeException("포트원 서버 통신 실패: " + e.getMessage());
            }
        }

        return Reservation.fromEntity(reservationRepository.save(reservation));
    }

    @Override
    @Transactional
    public Reservation cancelReservation(Long reservationId, Long userId) {
        ReservationEntity reservation = reservationRepository.findById(reservationId)
                .orElseThrow(ReservationRuntimeException::RESERVATION_NOT_FOUND);

        if (!reservation.getUser().getId().equals(userId)) {
            throw new RuntimeException("자신의 예약만 취소할 수 있습니다.");
        }

        // 취소 가능한 상태 체크 (이미 취소되었거나 환불된 경우 등 제외)
        if (reservation.getStatus() != ReservationStatus.pending && reservation.getStatus() != ReservationStatus.paid) {
            throw ReservationRuntimeException.CANNOT_CANCEL();
        }

        // 1. 예약 상태 변경
        reservation.setStatus(ReservationStatus.cancelled);
        reservation.setUpdatedAt(LocalDateTime.now());

        // 2. 연결된 좌석 해제
        List<ScheduleSeatEntity> linkedSeats = scheduleSeatRepository.findByReservation(reservation);
        for (ScheduleSeatEntity ss : linkedSeats) {
            ss.setReservation(null);
            ss.setUsers(null);
        }
        scheduleSeatRepository.saveAll(linkedSeats);

        return Reservation.fromEntity(reservationRepository.save(reservation));
    }

    @Override
    public List<Reservation> findByUserIdAndStatus(Long userId, ReservationStatus status) {
        return reservationRepository.findByUserIdAndStatus(userId, status).stream()
                .map(Reservation::fromEntity)
                .toList();
    }

    private void notifyReservation(Reservation reservation) {
        // 알림 서비스 연동을 위한 데이터 전송 Placeholder
        log.info("[Notification] 예약 정보 전송 - 유저 ID: {}, 예약 코드: {}, 총 금액: {}", 
                reservation.getUser().getId(), reservation.getReservation_code(), reservation.getTotal_amount());
    }

    @Override
    @Transactional
    public Reservation update(Long id, Reservation reservation) {
        ReservationEntity existing = reservationRepository.findById(id)
                .orElseThrow(ReservationRuntimeException::RESERVATION_NOT_FOUND);
        
        existing.setStatus(reservation.getStatus());
        existing.setTotal_amount(reservation.getTotal_amount());
        existing.setUpdatedAt(LocalDateTime.now());
        
        return Reservation.fromEntity(reservationRepository.save(existing));
    }

    @Override
    public List<Reservation> findById(Long id) {
        return reservationRepository.findById(id).stream()
                .map(Reservation::fromEntity)
                .toList();
    }

    @Override
    public List<Reservation> findAll() {
        return reservationRepository.findAll().stream()
                .map(Reservation::fromEntity)
                .toList();
    }

    @Override
    @Transactional
    public void delete(Long id) {
        ReservationEntity reservation = reservationRepository.findById(id)
                .orElseThrow(ReservationRuntimeException::RESERVATION_NOT_FOUND);
        reservationRepository.delete(reservation);
    }

    @Transactional
    public void cleanupExpiredReservations() {
        LocalDateTime now = LocalDateTime.now();
        List<ReservationEntity> expiredReservations = reservationRepository.findByStatusAndExpiresAtBefore(ReservationStatus.pending, now);

        if(expiredReservations.isEmpty()) return;

        for(ReservationEntity reservation : expiredReservations) {
            
            reservation.setStatus(ReservationStatus.expired);

            List<ScheduleSeatEntity> seats = scheduleSeatRepository.findByReservation(reservation);
            for(ScheduleSeatEntity seat : seats) {
                seat.setReservation(null);
                seat.setUsers(null);
            }
            
            log.info("[Scheduler] 만료된 예약 취소 및 좌석 해제 : {}", reservation.getReservation_code());
        }
    }

}
