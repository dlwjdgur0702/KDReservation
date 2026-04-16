package com.team_tree.urmole.domain.reservation.repository;

import com.querydsl.core.types.dsl.BooleanExpression;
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

import java.util.List;

@Repository
@RequiredArgsConstructor
public class ReservationRepositoryImpl implements ReservationCustomRepository {

    private final JPAQueryFactory queryFactory;

    @Override
    public Page<ReservationEntity> search(ReservationSearchDTO dto, Pageable pageable) {
        QReservationEntity reservation = QReservationEntity.reservationEntity;

        List<ReservationEntity> content = queryFactory
                .selectFrom(reservation)
                .leftJoin(reservation.user).fetchJoin()
                .leftJoin(reservation.matchScheduleEntity).fetchJoin()
                // scheduleSeats는 @BatchSize로 처리되므로 여기서 fetchJoin 하지 않음
                .where(
                        keywordEq(reservation, dto.getKeyword()),
                        statusEq(reservation, dto.getStatus()),
                        teamIdEq(reservation, dto.getTeamId()),
                        dateBetween(reservation, dto.getStartDate(), dto.getEndDate())
                )
                .offset(pageable.getOffset())
                .limit(pageable.getPageSize())
                .orderBy(reservation.createdAt.desc())
                .fetch();

        JPAQuery<Long> countQuery = queryFactory
                .select(reservation.count())
                .from(reservation)
                .where(
                        keywordEq(reservation, dto.getKeyword()),
                        statusEq(reservation, dto.getStatus()),
                        teamIdEq(reservation, dto.getTeamId()),
                        dateBetween(reservation, dto.getStartDate(), dto.getEndDate())
                );

        return PageableExecutionUtils.getPage(content, pageable, countQuery::fetchOne);
    }

    private BooleanExpression keywordEq(QReservationEntity r, String keyword) {
        return StringUtils.hasText(keyword) 
                ? r.reservation_code.containsIgnoreCase(keyword).or(r.user.name.containsIgnoreCase(keyword)) 
                : null;
    }

    private BooleanExpression statusEq(QReservationEntity r, String status) {
        return StringUtils.hasText(status) 
                ? r.status.eq(ReservationStatus.valueOf(status)) 
                : null;
    }

    private BooleanExpression teamIdEq(QReservationEntity r, Long teamId) {
        return teamId != null 
                ? r.matchScheduleEntity.match.homeTeam.id.eq(teamId)
                  .or(r.matchScheduleEntity.match.awayTeam.id.eq(teamId))
                : null;
    }

    private BooleanExpression dateBetween(QReservationEntity r, java.time.LocalDate start, java.time.LocalDate end) {
        if (start == null && end == null) return null;
        if (start != null && end != null) return r.createdAt.goe(start.atStartOfDay()).and(r.createdAt.loe(end.atTime(23, 59, 59)));
        if (start != null) return r.createdAt.goe(start.atStartOfDay());
        return r.createdAt.loe(end.atTime(23, 59, 59));
    }
}
