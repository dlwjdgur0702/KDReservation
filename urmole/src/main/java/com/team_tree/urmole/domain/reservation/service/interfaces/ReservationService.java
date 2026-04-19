package com.team_tree.urmole.domain.reservation.service.interfaces;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import com.team_tree.urmole.domain.reservation.model.Reservation;
import com.team_tree.urmole.interfaces.dto.request.reservation.ReservationRequestDTO;
import com.team_tree.urmole.interfaces.dto.response.reservation.ReservationResponseDTO;
import com.team_tree.urmole.interfaces.dto.response.reservation.MyPageReservationListResponse;

import com.team_tree.urmole.domain.reservation.model.ReservationStatus;

public interface ReservationService {

    Reservation create(ReservationRequestDTO request);

    Reservation update(Long id, Reservation reservation);

    List<Reservation> findById(Long id);

    ReservationResponseDTO findByIdAsDTO(Long id); // 추가

    Page<Reservation> findAll(Pageable pageable);

    Page<ReservationResponseDTO> searchReservations(com.team_tree.urmole.interfaces.dto.request.reservation.ReservationSearchDTO dto, Pageable pageable);

    Page<ReservationResponseDTO> findAllAsDTO(Pageable pageable); // 추가

    List<Reservation> findAll();

    void delete (Long id);

    Reservation confirmPayment(Long reservationId, Long userId, String impUid, String payMethod);
    Reservation confirmPaymentByCode(String reservationCode, Long userId, String impUid, String payMethod);

    Reservation cancelReservation(Long reservationId, Long userId);

    List<Reservation> findByUserIdAndStatus(Long userId, ReservationStatus status);

    MyPageReservationListResponse findMyReservations(
        Long userId,
        List<ReservationStatus> statuses,
        LocalDateTime cursor,
        Integer limit
    );

    void cleanupExpiredReservations();
}
