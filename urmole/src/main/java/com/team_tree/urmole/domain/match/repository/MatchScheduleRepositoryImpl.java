package com.team_tree.urmole.domain.match.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.support.PageableExecutionUtils;
import org.springframework.stereotype.Repository;
import org.springframework.util.StringUtils;

import com.querydsl.core.types.Order;
import com.querydsl.core.types.OrderSpecifier;
import com.querydsl.jpa.impl.JPAQueryFactory;
import com.team_tree.urmole.infrastructure.persistence.entity.MatchScheduleEntity;
import com.team_tree.urmole.infrastructure.persistence.entity.QMatchEntity;
import com.team_tree.urmole.infrastructure.persistence.entity.QMatchScheduleEntity;
import com.team_tree.urmole.infrastructure.persistence.entity.QStadiumEntity;
import com.team_tree.urmole.infrastructure.persistence.entity.QTeamEntity;
import com.team_tree.urmole.interfaces.dto.request.match_schedule.ScheduleSearchDTO;

import lombok.RequiredArgsConstructor;

@Repository
@RequiredArgsConstructor
public class MatchScheduleRepositoryImpl implements MatchScheduleCustomRepository {
    private final JPAQueryFactory queryFactory;

    @Override
    public Page<MatchScheduleEntity> search(ScheduleSearchDTO searchDTO, Pageable pageable) {
        QMatchScheduleEntity schedule = QMatchScheduleEntity.matchScheduleEntity;
        QMatchEntity match = QMatchEntity.matchEntity;
        QTeamEntity homeTeam = QTeamEntity.teamEntity;
        QTeamEntity awayTeam = new QTeamEntity("awayTeam");
        QStadiumEntity stadium = QStadiumEntity.stadiumEntity;

        // TODO: 정렬 문제 해결해야함, 필터링 되거나 키워크로 가져오는 것까지는 좋은데 정렬되는 순서대로 가져오기 때문에 만족스럽지 않음.
        // 수정 방향 -> 키워드에 제일 가까운 값을 찾아 가져와야함. title, teams, stadium 등등
        // match, two teams, stadium 다 합쳐 가져오기
        // 검색 키워드: title, homeTeam, awayTeam, stadium 비슷 글자가 있다면 가져옴.
        List<MatchScheduleEntity> content = queryFactory.selectFrom(schedule)
                .leftJoin(schedule.match, match).fetchJoin()
                .leftJoin(match.homeTeam, homeTeam).fetchJoin()
                .leftJoin(match.awayTeam, awayTeam).fetchJoin()
                .leftJoin(match.stadium, stadium).fetchJoin()
                .where(
                        // delFlag filter (exclude deleted records)
                        schedule.delFlag.eq(false),
                        // Keyword search across multiple fields
                        StringUtils.hasText(searchDTO.getKeyword())
                                ? schedule.title.containsIgnoreCase(searchDTO.getKeyword())
                                        .or(homeTeam.name.containsIgnoreCase(searchDTO.getKeyword()))
                                        .or(awayTeam.name.containsIgnoreCase(searchDTO.getKeyword()))
                                        .or(stadium.name.containsIgnoreCase(searchDTO.getKeyword()))
                                : null,
                        // Title filter
                        StringUtils.hasText(searchDTO.getTitle())
                                ? schedule.title.containsIgnoreCase(searchDTO.getTitle())
                                : null,
                        // Home team filter
                        searchDTO.getHomeTeamId() != null
                                ? match.homeTeam.id.eq(searchDTO.getHomeTeamId())
                                : null,
                        // Away team filter
                        searchDTO.getAwayTeamId() != null
                                ? match.awayTeam.id.eq(searchDTO.getAwayTeamId())
                                : null,
                        // Venue/Stadium filter
                        searchDTO.getStadiumId() != null
                                ? match.stadium.id.eq(searchDTO.getStadiumId())
                                : null,
                        // Created date range filter
                        searchDTO.getCreatedAfter() != null
                                ? schedule.createdAt.goe(searchDTO.getCreatedAfter())
                                : null,
                        searchDTO.getCreatedBefore() != null
                                ? schedule.createdAt.loe(searchDTO.getCreatedBefore())
                                : null)
                .orderBy(getOrderSpecifier(pageable.getSort()))
                .offset(pageable.getOffset())
                .limit(pageable.getPageSize())
                .fetch();

        // TODO: 이건 과연 효율적인가??
        // 두번 쿼리는 좀 ㄷㄷ
        Long total = queryFactory.select(schedule.count())
                .from(schedule)
                .leftJoin(schedule.match, match)
                .leftJoin(match.homeTeam, homeTeam)
                .leftJoin(match.awayTeam, awayTeam)
                .leftJoin(match.stadium, stadium)
                .where(
                        schedule.delFlag.eq(false),
                        StringUtils.hasText(searchDTO.getKeyword())
                                ? schedule.title.containsIgnoreCase(searchDTO.getKeyword())
                                        .or(homeTeam.name.containsIgnoreCase(searchDTO.getKeyword()))
                                        .or(awayTeam.name.containsIgnoreCase(searchDTO.getKeyword()))
                                        .or(stadium.name.containsIgnoreCase(searchDTO.getKeyword()))
                                : null,
                        StringUtils.hasText(searchDTO.getTitle())
                                ? schedule.title.containsIgnoreCase(searchDTO.getTitle())
                                : null,
                        searchDTO.getHomeTeamId() != null
                                ? match.homeTeam.id.eq(searchDTO.getHomeTeamId())
                                : null,
                        searchDTO.getAwayTeamId() != null
                                ? match.awayTeam.id.eq(searchDTO.getAwayTeamId())
                                : null,
                        searchDTO.getStadiumId() != null
                                ? match.stadium.id.eq(searchDTO.getStadiumId())
                                : null,
                        searchDTO.getCreatedAfter() != null
                                ? schedule.createdAt.goe(searchDTO.getCreatedAfter())
                                : null,
                        searchDTO.getCreatedBefore() != null
                                ? schedule.createdAt.loe(searchDTO.getCreatedBefore())
                                : null)
                .fetchOne();
        // TODO: 컨텐츠 null point exception
        return PageableExecutionUtils.getPage(content, pageable, () -> total != null ? total : 0L);
    }

    @Override
    public Optional<MatchScheduleEntity> findOne(Long id) {
        QMatchEntity match = QMatchEntity.matchEntity;
        QTeamEntity homeTeam = QTeamEntity.teamEntity;
        QTeamEntity awayTeam = new QTeamEntity("awayTeam");
        QStadiumEntity stadium = QStadiumEntity.stadiumEntity;
        QMatchScheduleEntity schedule = QMatchScheduleEntity.matchScheduleEntity;

        return Optional.ofNullable(queryFactory.selectFrom(schedule)
                .leftJoin(schedule.match, match).fetchJoin()
                .leftJoin(match.homeTeam, homeTeam).fetchJoin()
                .leftJoin(match.awayTeam, awayTeam).fetchJoin()
                .leftJoin(match.stadium, stadium).fetchJoin()
                .where(schedule.id.eq(id), schedule.delFlag.eq(false))
                .fetchOne());
    }

    private OrderSpecifier<?> getOrderSpecifier(Sort pageableSort) {
        // Pageable의 Sort 사용 (기본: createdAt desc)
        if (pageableSort.isSorted()) {
            Sort.Order order = pageableSort.iterator().next();
            return createOrderSpecifier(order.getProperty(), order.getDirection());
        }

        // 기본 정렬
        return createOrderSpecifier("createdAt", Sort.Direction.DESC);
    }

    private OrderSpecifier<?> createOrderSpecifier(String field, Sort.Direction direction) {
        Order order = direction.isAscending() ? Order.ASC : Order.DESC;
        return createOrderSpecifier(field, order);
    }

    private OrderSpecifier<?> createOrderSpecifier(String field, Order direction) {
        QMatchScheduleEntity schedule = QMatchScheduleEntity.matchScheduleEntity;
        // QMatch match = QMatch.match;

        return switch (field) {
            case "createdAt" -> new OrderSpecifier<>(direction, schedule.createdAt);
            case "updatedAt" -> new OrderSpecifier<>(direction, schedule.updatedAt);
            case "title" -> new OrderSpecifier<>(direction, schedule.title);
            case "matchDate" -> new OrderSpecifier<>(direction, schedule.matchDate);
            case "id" -> new OrderSpecifier<>(direction, schedule.id);
            default -> new OrderSpecifier<>(Order.DESC, schedule.createdAt);
        };
    }

}