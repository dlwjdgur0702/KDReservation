package com.team_tree.urmole.domain.reservation.repository;

import com.querydsl.core.types.dsl.BooleanExpression;
import com.querydsl.core.types.dsl.Expressions;
import com.querydsl.jpa.impl.JPAQuery;
import com.querydsl.jpa.impl.JPAQueryFactory;
import com.team_tree.urmole.domain.reservation.model.ReservationStatus;
import com.team_tree.urmole.infrastructure.persistence.entity.QReservationEntity;
import com.team_tree.urmole.infrastructure.persistence.entity.ReservationEntity;
import com.team_tree.urmole.interfaces.dto.request.reservation.ReservationSearchDTO;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.support.PageableExecutionUtils;
import org.springframework.stereotype.Repository;
import org.springframework.util.StringUtils;

import java.time.LocalDateTime;
import java.util.List;

@Repository
@RequiredArgsConstructor
public class ReservationRepositoryImpl implements ReservationCustomRepository {

    private final JPAQueryFactory queryFactory;

    @Override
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

    @Override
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

    @Override
    public Page<ReservationEntity> search(ReservationSearchDTO dto, Pageable pageable) {
        QReservationEntity reservation = QReservationEntity.reservationEntity;

        List<ReservationEntity> content = queryFactory
                .selectFrom(reservation)
                .leftJoin(reservation.user).fetchJoin()
                .leftJoin(reservation.matchScheduleEntity).fetchJoin()
                .leftJoin(reservation.payment).fetchJoin()
                .where(
                        keywordEq(reservation, dto.getKeyword()),
                        statusEq(reservation, dto.getStatus()),
                        reservationDateEq(reservation, dto.getReservationDate()),
                        matchDateEq(reservation, dto.getMatchDate()),
                        paymentDateEq(reservation, dto.getPaymentDate())
                )
                .offset(pageable.getOffset())
                .limit(pageable.getPageSize())
                .orderBy(reservation.createdAt.desc())
                .fetch();

        JPAQuery<Long> countQuery = queryFactory
                .select(reservation.count())
                .from(reservation)
                .leftJoin(reservation.payment)
                .where(
                        keywordEq(reservation, dto.getKeyword()),
                        statusEq(reservation, dto.getStatus()),
                        reservationDateEq(reservation, dto.getReservationDate()),
                        matchDateEq(reservation, dto.getMatchDate()),
                        paymentDateEq(reservation, dto.getPaymentDate())
                );

        return PageableExecutionUtils.getPage(content, pageable, countQuery::fetchOne);
    }

    private BooleanExpression keywordEq(QReservationEntity r, String keyword) {
        return StringUtils.hasText(keyword) 
                ? r.reservation_code.containsIgnoreCase(keyword)
                    .or(r.payment.paymentCode.containsIgnoreCase(keyword))
                    .or(r.user.name.containsIgnoreCase(keyword))
                    .or(r.user.phone.containsIgnoreCase(keyword))
                    .or(r.user.email.containsIgnoreCase(keyword))
                : null;
    }

    private BooleanExpression statusEq(QReservationEntity r, String status) {
        return StringUtils.hasText(status) ? r.status.eq(ReservationStatus.valueOf(status)) : null;
    }

    private BooleanExpression reservationDateEq(QReservationEntity r, java.time.LocalDate date) {
        return date != null ? r.createdAt.between(date.atStartOfDay(), date.atTime(23, 59, 59)) : null;
    }

    private BooleanExpression matchDateEq(QReservationEntity r, java.time.LocalDate date) {
        return date != null ? Expressions.dateTemplate(java.time.LocalDate.class, "DATE({0})", r.matchScheduleEntity.matchDate).eq(date) : null;
    }

    private BooleanExpression paymentDateEq(QReservationEntity r, java.time.LocalDate date) {
        return date != null ? Expressions.dateTemplate(java.time.LocalDate.class, "DATE({0})", r.payment.paidAt).eq(date) : null;
    }
}
