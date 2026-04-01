package com.team_tree.urmole.domain.reservation.service;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.fasterxml.jackson.databind.deser.DataFormatReaders.Match;
import com.team_tree.urmole.domain.match.model.MatchSchedule;
import com.team_tree.urmole.domain.reservation.model.Reservation;
import com.team_tree.urmole.domain.reservation.service.interfaces.ReservationService;
import com.team_tree.urmole.infrastructure.persistence.entity.MatchScheduleEntity;
import com.team_tree.urmole.infrastructure.persistence.entity.ReservationEntity;
import com.team_tree.urmole.infrastructure.persistence.entity.ScheduleSeatEntity;
import com.team_tree.urmole.infrastructure.persistence.entity.UsersEntity;
import com.team_tree.urmole.infrastructure.persistence.repository.MatchScheduleRepository;
import com.team_tree.urmole.infrastructure.persistence.repository.ReservationRepository;
import com.team_tree.urmole.infrastructure.persistence.repository.ScheduleSeatRepository;
import com.team_tree.urmole.infrastructure.persistence.repository.UsersRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class ReservationServiceImpl implements ReservationService {

    private final ReservationRepository reservationRepository;
    private final UsersRepository usersRepository;
    private final MatchScheduleRepository matchScheduleRepository;

    @Transactional
    public Reservation create(Reservation reservation) {

        UsersEntity users = usersRepository.findById(reservation.getUser().getId())
                .orElseThrow(() -> new RuntimeException("해당 유저를 찾을 수 없습니다."));

        MatchScheduleEntity matchScheduleEntity = matchScheduleRepository.findById(reservation.getMatchSchedule().getId())
                .orElseThrow(() -> new RuntimeException("해당 매치 스케쥴을 찾을 수 없습니다."));

        ReservationEntity reservations = ReservationEntity.builder()
                .total_amount(reservation.getTotal_amount())
                .expiresAt(reservation.getExpiresAt())
                .status(reservation.getStatus())
                .reservation_code(reservation.getReservation_code())
                .createdAt(LocalDateTime.now())
                .updatedAt(LocalDateTime.now())
                .user(users)
                .matchScheduleEntity(matchScheduleEntity)
                .build();

        ReservationEntity saved = reservationRepository.save(reservations);

        return Reservation.fromEntity(saved);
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
