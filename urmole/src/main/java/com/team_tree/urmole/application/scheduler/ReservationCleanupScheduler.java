package com.team_tree.urmole.application.scheduler;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import com.team_tree.urmole.domain.reservation.model.ReservationStatus;
import com.team_tree.urmole.infrastructure.persistence.entity.ReservationEntity;
import com.team_tree.urmole.infrastructure.persistence.entity.ScheduleSeatEntity;
import com.team_tree.urmole.infrastructure.persistence.repository.ReservationRepository;
import com.team_tree.urmole.infrastructure.persistence.repository.ScheduleSeatRepository;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@Component
@RequiredArgsConstructor
public class ReservationCleanupScheduler {

    private final ReservationRepository reservationRepository;
    private final ScheduleSeatRepository scheduleSeatRepository;

    /**
     * 30초마다 만료된 예약(booked 상태이면서 expiresAt이 지난 예약)을 찾아 처리합니다.
     */
    @Scheduled(fixedRate = 30000)
    @Transactional
    public void cleanupExpiredReservations() {
        log.info("[Scheduler] 만료된 예약 정리를 시작합니다...");
        
        List<ReservationEntity> expiredReservations = reservationRepository.findByStatusAndExpiresAtBefore(
                ReservationStatus.pending, LocalDateTime.now());

        if (expiredReservations.isEmpty()) {
            log.info("[Scheduler] 정리할 만료된 예약이 없습니다.");
            return;
        }

        for (ReservationEntity reservation : expiredReservations) {
            log.info("[Scheduler] 예약 만료 처리 - 코드: {}, 만료시간: {}", 
                    reservation.getReservation_code(), reservation.getExpiresAt());
            
            // 1. 예약 상태 변경
            reservation.setStatus(ReservationStatus.expired);
            reservation.setUpdatedAt(LocalDateTime.now());
            
            // 2. 해당 예약에 묶여있던 좌석들 해제 (null 처리)
            List<ScheduleSeatEntity> linkedSeats = scheduleSeatRepository.findByReservation(reservation);
            for (ScheduleSeatEntity seat : linkedSeats) {
                seat.setReservation(null);
                seat.setUsers(null);
            }
            scheduleSeatRepository.saveAll(linkedSeats);
        }

        reservationRepository.saveAll(expiredReservations);
        log.info("[Scheduler] 총 {}건의 예약이 만료 처리되었습니다.", expiredReservations.size());
    }
}
