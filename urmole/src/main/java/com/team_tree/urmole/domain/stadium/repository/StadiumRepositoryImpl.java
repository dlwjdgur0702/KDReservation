package com.team_tree.urmole.domain.stadium.repository;

import org.springframework.stereotype.Repository;

import com.querydsl.jpa.impl.JPAQueryFactory;
import com.team_tree.urmole.infrastructure.persistence.entity.QSeatEntity;
import com.team_tree.urmole.infrastructure.persistence.entity.QSeatSectionEntity;
import com.team_tree.urmole.infrastructure.persistence.entity.QStadiumEntity;

import lombok.RequiredArgsConstructor;

@Repository
@RequiredArgsConstructor
public class StadiumRepositoryImpl implements StadiumCustomRepository {

    private final JPAQueryFactory queryFactory;

    @Override
    public Integer findTotalSeatCount(Long stadiumId) {
        QStadiumEntity stadium = QStadiumEntity.stadiumEntity;
        QSeatSectionEntity seatSection = QSeatSectionEntity.seatSectionEntity;
        QSeatEntity seat = QSeatEntity.seatEntity;

        return queryFactory
                .select(seat.count())
                .from(seat)
                .innerJoin(seat.section, seatSection)
                .innerJoin(seatSection.stadium, stadium)
                .where(stadium.id.eq(stadiumId))
                .fetchOne()
                .intValue();
    }
}
