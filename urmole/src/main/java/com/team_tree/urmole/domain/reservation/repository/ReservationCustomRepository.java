package com.team_tree.urmole.domain.reservation.repository;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import com.team_tree.urmole.infrastructure.persistence.entity.ReservationEntity;
import com.team_tree.urmole.interfaces.dto.request.reservation.ReservationSearchDTO;

public interface ReservationCustomRepository {
    Page<ReservationEntity> search(ReservationSearchDTO dto, Pageable pageable);

    // 한달동안 예약 건 수를 조회
    long findReservationCountOnMonth(int year, int month);
    // 한달동안 매출을 조회
    long findTotalRevenueOnMonth(int year, int month);
}
