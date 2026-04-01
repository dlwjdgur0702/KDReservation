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

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class ReservationServiceImpl implements ReservationService {

    private final ReservationRepository reservationRepository;
    private final UsersRepository usersRepository;
    private final MatchScheduleRepository matchScheduleRepository;
    private final ScheduleSeatRepository scheduleSeatRepository;
    private final MatchSeatLockService matchSeatLockService;

    @Override
    @Transactional
    public Reservation create(ReservationRequestDTO request, Long userId) {
        // 1. 유저 및 스케줄 확인
        UsersEntity user = usersRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("해당 유저를 찾을 수 없습니다."));

        MatchScheduleEntity matchSchedule = matchScheduleRepository.findById(request.getScheduleId())
                .orElseThrow(() -> new RuntimeException("해당 매치 스케쥴을 찾을 수 없습니다."));

        // 2. 좌석 락 검증 (Redis)
        for (Long seatId : request.getSeatIds()) {
            boolean isLockedByMe = matchSeatLockService.isLocked(request.getScheduleId(), request.getSectionId(), seatId, userId);
            if (!isLockedByMe) {
                throw new RuntimeException("좌석 " + seatId + "에 대한 락을 보유하고 있지 않거나 만료되었습니다.");
            }
        }

        // 3. 해당 좌석들이 이미 예약되었는지 DB 확인 (Double Check)
        List<ScheduleSeatEntity> scheduleSeats = scheduleSeatRepository.findByMatchScheduleIdAndSeatIdIn(request.getScheduleId(), request.getSeatIds());
        for (ScheduleSeatEntity ss : scheduleSeats) {
            if (ss.getReservation() != null) {
                throw new RuntimeException("좌석 " + ss.getSeat().getId() + "는 이미 다른 예약이 진행 중이거나 완료되었습니다.");
            }
        }

        // 4. 예약 번호 생성
        String reservationCode = "KDHIT-" + UUID.randomUUID().toString().substring(0, 12).toUpperCase();

        // 5. 예약 엔티티 생성
        ReservationEntity reservationEntity = ReservationEntity.builder()
                .user(user)
                .matchScheduleEntity(matchSchedule)
                .reservation_code(reservationCode)
                .status(ReservationStatus.booked) // 초기 상태: 예약됨(결제대기)
                .expiresAt(LocalDateTime.now().plusMinutes(10)) // 10분 내 미결제 시 만료 !!!!!!!추후 시간 수정!!!!!!!!
                .total_amount(0) // 실제로는 좌석 가격 합산 로직 필요
                .build();

        ReservationEntity savedReservation = reservationRepository.save(reservationEntity);

        // 6. ScheduleSeatEntity에 예약 정보 업데이트
        for (ScheduleSeatEntity ss : scheduleSeats) {
            ss.setReservation(savedReservation);
            ss.setUsers(user);
        }
        scheduleSeatRepository.saveAll(scheduleSeats);

        return Reservation.fromEntity(savedReservation);
    }

    @Transactional
    public Reservation update(Long id, Reservation reservation) {

        UsersEntity users = usersRepository.findById(reservation.getUser().getId())
                .orElseThrow(() -> new RuntimeException("해당 유저를 찾을 수 없습니다."));

        MatchScheduleEntity matchScheduleEntity = matchScheduleRepository.findById(reservation.getMatchSchedule().getId())
                .orElseThrow(() -> new RuntimeException("해당 매치 스케쥴을 찾을 수 없습니다."));

        ReservationEntity reservations = ReservationEntity.builder()
                .id(id)
                .total_amount(reservation.getTotal_amount())
                .expiresAt(reservation.getExpiresAt())
                .status(reservation.getStatus())
                .reservation_code(reservation.getReservation_code())
                .updatedAt(LocalDateTime.now())
                .user(users)
                .matchScheduleEntity(matchScheduleEntity)
                .build();

        ReservationEntity updated = reservationRepository.save(reservations);

        return Reservation.fromEntity(updated);
    }

    public List<Reservation> findById(Long id) {
        
        List<ReservationEntity> entities = reservationRepository.findById(id).stream().toList();

        return entities.stream()
                .map(Reservation::fromEntity)
                .toList();
    }

    public List<Reservation> findAll() {
        List<ReservationEntity> entities = reservationRepository.findAll();

        return entities.stream()
                .map(Reservation::fromEntity)
                .toList();

    }

    public void delete(Long id) {

        ReservationEntity reservation = reservationRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("해당 예약을 찾을 수 없습니다."));

        reservationRepository.delete(reservation);
    }

}
