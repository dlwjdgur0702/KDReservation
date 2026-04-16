package com.team_tree.urmole.domain.reservation.repository;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import com.team_tree.urmole.infrastructure.persistence.entity.ReservationEntity;
import com.team_tree.urmole.interfaces.dto.request.reservation.ReservationSearchDTO;

public interface ReservationCustomRepository {
    Page<ReservationEntity> search(ReservationSearchDTO dto, Pageable pageable);
}
