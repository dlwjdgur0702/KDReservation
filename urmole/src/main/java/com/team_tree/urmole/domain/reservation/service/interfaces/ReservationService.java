package com.team_tree.urmole.domain.reservation.service.interfaces;

import java.util.List;

import com.team_tree.urmole.domain.reservation.model.Reservation;

public interface ReservationService {

    Reservation create(Reservation reservation);

    Reservation update(Long id, Reservation reservation);

    List<Reservation> findById(Long id);

    List<Reservation> findAll();

    void delete (Long id);
    
}
