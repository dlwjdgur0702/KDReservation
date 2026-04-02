package com.team_tree.urmole.domain.reservation.service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.team_tree.urmole.application.service.seat.MatchSeatLockService;
import com.team_tree.urmole.domain.reservation.model.Reservation;
import com.team_tree.urmole.domain.reservation.model.ReservationStatus;
import com.team_tree.urmole.domain.reservation.service.interfaces.ReservationService;
import com.team_tree.urmole.infrastructure.persistence.entity.MatchScheduleEntity;
import com.team_tree.urmole.infrastructure.persistence.entity.ReservationEntity;
import com.team_tree.urmole.infrastructure.persistence.entity.ScheduleSeatEntity;
import com.team_tree.urmole.infrastructure.persistence.entity.UsersEntity;
import com.team_tree.urmole.infrastructure.persistence.repository.MatchScheduleRepository;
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

    @Override
    @Transactional
    public Reservation create(ReservationRequestDTO request, Long userId) {
        // 1. 유저 및 스케줄 확인
        UsersEntity user = usersRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("해당 유저를 찾을 수 없습니다."));

        MatchScheduleEntity matchSchedule = matchScheduleRepository.findById(request.getScheduleId())
                .orElseThrow(() -> new RuntimeException("해당 매치 스케쥴을 찾을 수 없습니다."));

        // 2. 해당 좌석들이 존재하는지 및 이미 예약되었는지 DB 확인 (Double Check)
        List<ScheduleSeatEntity> scheduleSeats = scheduleSeatRepository.findByMatchScheduleIdAndSeatIdIn(request.getScheduleId(), request.getSeatIds());
        
        if (scheduleSeats.size() != request.getSeatIds().size()) {
            throw new RuntimeException("일부 좌석이 해당 경기 일정에 존재하지 않거나 찾을 수 없습니다.");
        }

        int totalAmount = 0;
        for (ScheduleSeatEntity ss : scheduleSeats) {
            if (ss.getReservation() != null) {
                throw new RuntimeException("좌석 " + ss.getSeat().getId() + "는 이미 다른 예약이 진행 중이거나 완료되었습니다.");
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
                .status(ReservationStatus.booked) // 초기 상태: 예약됨(결제대기)
                .expiresAt(LocalDateTime.now().plusMinutes(10)) // 10분 내 미결제 시 만료   **시간은 추후 수정 가능 > 인터넷 검색 결과 카드 결제는 5~10분 이내로 결제해야 예매 유지 가능
                .total_amount(totalAmount) 
                .build();

        ReservationEntity savedReservation = reservationRepository.save(reservationEntity);

        // 5. ScheduleSeatEntity에 예약 정보 업데이트
        for (ScheduleSeatEntity ss : scheduleSeats) {
            ss.setReservation(savedReservation);
            ss.setUsers(user);
        }
        scheduleSeatRepository.saveAll(scheduleSeats);

        // 6. 알림 전송 (Placeholder)
        notifyReservation(Reservation.fromEntity(savedReservation));    //수정 예정

        return Reservation.fromEntity(savedReservation);
    }

    @Override
    @Transactional
    public Reservation confirmPayment(Long reservationId, Long userId) {
        ReservationEntity reservation = reservationRepository.findById(reservationId)
                .orElseThrow(() -> new RuntimeException("해당 예약을 찾을 수 없습니다."));

        if (!reservation.getUser().getId().equals(userId)) {
            throw new RuntimeException("자신의 예약만 결제할 수 있습니다.");
        }

        if (reservation.getStatus() != ReservationStatus.booked) {
            throw new RuntimeException("결제 가능한 상태가 아닙니다. 현재 상태: " + reservation.getStatus());
        }

        if (reservation.getExpiresAt().isBefore(LocalDateTime.now())) {
            reservation.setStatus(ReservationStatus.expired);
            throw new RuntimeException("예약 결제 시간이 만료되었습니다.");
        }

        reservation.setStatus(ReservationStatus.paid);
        reservation.setUpdatedAt(LocalDateTime.now());
        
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
        // ... 기존 로직과 동일하거나 유사하게 유지
        ReservationEntity existing = reservationRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("해당 예약을 찾을 수 없습니다."));
        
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
                .orElseThrow(() -> new RuntimeException("해당 예약을 찾을 수 없습니다."));
        reservationRepository.delete(reservation);
    }

}
