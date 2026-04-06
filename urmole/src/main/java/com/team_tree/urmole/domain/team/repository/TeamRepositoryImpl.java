package com.team_tree.urmole.domain.team.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.stereotype.Repository;

import com.querydsl.jpa.impl.JPAQueryFactory;
import com.team_tree.urmole.infrastructure.persistence.entity.QImageEntity;
import com.team_tree.urmole.infrastructure.persistence.entity.QStadiumEntity;
import com.team_tree.urmole.infrastructure.persistence.entity.QStadiumTeamEntity;
import com.team_tree.urmole.infrastructure.persistence.entity.QTeamEntity;
import com.team_tree.urmole.infrastructure.persistence.entity.TeamEntity;

import lombok.RequiredArgsConstructor;

@Repository
@RequiredArgsConstructor
public class TeamRepositoryImpl implements CustomTeamRepository {
    private final JPAQueryFactory queryFactory;

    @Override
    public Optional<TeamEntity> findWithStadiumsById(Long id) {
        QTeamEntity team = QTeamEntity.teamEntity;
        QStadiumTeamEntity stadiumTeam = QStadiumTeamEntity.stadiumTeamEntity;
        QStadiumEntity stadium = QStadiumEntity.stadiumEntity;
        QImageEntity image = QImageEntity.imageEntity;

        TeamEntity result = queryFactory
                .selectDistinct(team)
                .from(team)
                .leftJoin(team.stadiumTeams, stadiumTeam).fetchJoin()
                .leftJoin(stadiumTeam.stadium, stadium).fetchJoin()
                .leftJoin(team.logo, image).fetchJoin()
                .where(team.id.eq(id).and(team.delFlag.isFalse()))
                .fetchOne();

        return Optional.ofNullable(result);
    }

    @Override
    public List<TeamEntity> findAllWithStadiums() {
        QTeamEntity team = QTeamEntity.teamEntity;
        QStadiumTeamEntity stadiumTeam = QStadiumTeamEntity.stadiumTeamEntity;
        QStadiumEntity stadium = QStadiumEntity.stadiumEntity;
        QImageEntity image = QImageEntity.imageEntity;

        return queryFactory
                .selectDistinct(team)
                .from(team)
                .leftJoin(team.stadiumTeams, stadiumTeam).fetchJoin()
                .leftJoin(stadiumTeam.stadium, stadium).fetchJoin()
                .leftJoin(team.logo, image).fetchJoin()
                .where(team.delFlag.isFalse())
                .fetch();
    }

    @Override
    public Optional<TeamEntity> deleteTeamFlag(Long id) {
        QTeamEntity team = QTeamEntity.teamEntity;

        // 먼저 엔티티를 조회해서 반환할 값을 저장
        TeamEntity entity = queryFactory
                .selectFrom(team)
                .where(team.id.eq(id))
                .fetchOne();

        // 삭제 플래그 업데이트 실행
        queryFactory
                .update(team)
                .set(team.delFlag, true)
                .where(team.id.eq(id))
                .execute();

        return Optional.ofNullable(entity);
    }

}
