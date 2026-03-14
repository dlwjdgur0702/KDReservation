package com.team_tree.urmole.domain.team.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.stereotype.Repository;

import com.querydsl.jpa.impl.JPAQueryFactory;
import com.team_tree.urmole.domain.stadium.model.QStadium;
import com.team_tree.urmole.domain.stadium_team.model.QStadiumTeam;
import com.team_tree.urmole.domain.team.model.QTeam;
import com.team_tree.urmole.domain.team.model.Team;

import lombok.RequiredArgsConstructor;

@Repository
@RequiredArgsConstructor
public class TeamRepositoryImpl implements CustomTeamRepository {
    private final JPAQueryFactory queryFactory;

    @Override
    public Optional<Team> findWithStadiumsById(Long id) {
        QTeam team = QTeam.team;
        QStadiumTeam stadiumTeam = QStadiumTeam.stadiumTeam;
        QStadium stadium = QStadium.stadium;

        Team result = queryFactory
            .selectDistinct(team)
            .from(team)
            .leftJoin(team.stadiumTeams, stadiumTeam).fetchJoin()
            .leftJoin(stadiumTeam.stadium, stadium).fetchJoin()
            .where(team.id.eq(id)
                .and(team.isDeleted.isFalse()))
            .fetchOne();

        return Optional.ofNullable(result);
    }

    @Override
    public List<Team> findAllWithStadiums() {
        QTeam team = QTeam.team;
        QStadiumTeam stadiumTeam = QStadiumTeam.stadiumTeam;
        QStadium stadium = QStadium.stadium;

        return queryFactory
            .selectDistinct(team)
            .from(team)
            .leftJoin(team.stadiumTeams, stadiumTeam).fetchJoin()
            .leftJoin(stadiumTeam.stadium, stadium).fetchJoin()
            .where(team.isDeleted.isFalse())
            .fetch();
    }

}
