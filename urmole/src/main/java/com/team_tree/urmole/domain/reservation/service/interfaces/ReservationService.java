package com.team_tree.urmole.domain.reservation.service.interfaces;

import java.util.List;

import com.team_tree.urmole.domain.reservation.model.Reservation;
import com.team_tree.urmole.interfaces.dto.request.reservation.ReservationRequestDTO;

public interface ReservationService {

    Reservation create(ReservationRequestDTO request, Long userId);

    Reservation update(Long id, Reservation reservation);

    List<Reservation> findById(Long id);

    List<Reservation> findAll();

    void delete (Long id);
    
}
