package com.team_tree.urmole.domain.reservation.service.interfaces;

import java.util.List;

import com.team_tree.urmole.domain.reservation.model.Reservation;
import com.team_tree.urmole.interfaces.dto.request.reservation.ReservationRequestDTO;

import com.team_tree.urmole.domain.reservation.model.ReservationStatus;

public interface ReservationService {

    Reservation create(ReservationRequestDTO request, Long userId);

    Reservation update(Long id, Reservation reservation);

    List<Reservation> findById(Long id);

    List<Reservation> findAll();

    void delete (Long id);

    Reservation confirmPayment(Long reservationId, Long userId, String impUid, String payMethod);
    Reservation confirmPaymentByCode(String reservationCode, Long userId, String impUid, String payMethod);

    Reservation cancelReservation(Long reservationId, Long userId);

    List<Reservation> findByUserIdAndStatus(Long userId, ReservationStatus status);

    void cleanupExpiredReservations();
}
