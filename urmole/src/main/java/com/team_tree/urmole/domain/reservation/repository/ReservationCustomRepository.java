package com.team_tree.urmole.domain.reservation.repository;

public interface ReservationCustomRepository {
    // 한달동안 예약 건 수를 조회
    long findReservationCountOnMonth(int year, int month);
    // 한달동안 매출을 조회
    long findTotalRevenueOnMonth(int year, int month);
}
