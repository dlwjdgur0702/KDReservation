package com.team_tree.urmole.domain.reservation.repository;

import java.time.LocalDateTime;

import org.springframework.stereotype.Repository;

import com.querydsl.jpa.impl.JPAQueryFactory;
import com.team_tree.urmole.domain.reservation.model.ReservationStatus;
import com.team_tree.urmole.infrastructure.persistence.entity.QReservationEntity;

import lombok.RequiredArgsConstructor;


@Repository
@RequiredArgsConstructor
public class ReservationCustomRepositoryImpl implements ReservationCustomRepository {
    private final JPAQueryFactory queryFactory;

    public long findReservationCountOnMonth(int year, int month) {
        QReservationEntity reservation = QReservationEntity.reservationEntity;
        LocalDateTime startOfMonth = LocalDateTime.of(year, month, 1, 0, 0);
        LocalDateTime endOfMonth = startOfMonth.plusMonths(1);

        Long result = queryFactory
                .select(reservation.id.count())
                .from(reservation)
                .where(reservation.createdAt.goe(startOfMonth)
                        .and(reservation.createdAt.lt(endOfMonth))
                        .and(reservation.status.eq(ReservationStatus.paid)))
                .fetchOne();
        return result != null ? result : 0L;
    }

    public long findTotalRevenueOnMonth(int year, int month) {
        QReservationEntity reservation = QReservationEntity.reservationEntity;
        LocalDateTime startOfMonth = LocalDateTime.of(year, month, 1, 0, 0);
        LocalDateTime endOfMonth = startOfMonth.plusMonths(1);

        Integer result = queryFactory
                .select(reservation.total_amount.sum())
                .from(reservation)
                .where(reservation.createdAt.goe(startOfMonth)
                        .and(reservation.createdAt.lt(endOfMonth))
                        .and(reservation.status.eq(ReservationStatus.paid)))
                .fetchOne();
        return result != null ? result.longValue() : 0L;
    }


}
