package com.team_tree.urmole.domain.match.specification;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

import org.springframework.data.jpa.domain.Specification;

import com.team_tree.urmole.infrastructure.persistence.entity.MatchEntity;

import jakarta.persistence.criteria.JoinType;
import jakarta.persistence.criteria.Predicate;

public class MatchSpecification {

    public static Specification<MatchEntity> withKeyword(String keyword) {
        return (root, query, cb) -> {
            if (keyword == null || keyword.isBlank()) {
                return cb.conjunction();
            }

            List<Predicate> predicates = new ArrayList<>();
            String likePattern = "%" + keyword + "%";

            // title 검색
            predicates.add(cb.like(root.get("title"), likePattern));

            // homeTeam.name 검색 (left join)
            predicates.add(cb.like(
                cb.coalesce(root.join("homeTeam", JoinType.LEFT).get("name"), cb.literal("")),
                likePattern
            ));

            // awayTeam.name 검색 (left join)
            predicates.add(cb.like(
                cb.coalesce(root.join("awayTeam", JoinType.LEFT).get("name"), cb.literal("")),
                likePattern
            ));

            // stadium.name 검색 (left join - null 체크 포함)
            predicates.add(cb.like(
                cb.coalesce(root.join("stadium", JoinType.LEFT).get("name"), cb.literal("")),
                likePattern
            ));
            
            return cb.or(predicates.toArray(Predicate[]::new));
        };
    }

    public static Specification<MatchEntity> withTitle(String title) {
        return (root, query, cb) -> {
            if (title == null || title.isBlank()) {
                return cb.conjunction();
            }
            return cb.like(root.get("title"), "%" + title + "%");
        };
    }

    public static Specification<MatchEntity> withHomeTeamId(Long homeTeamId) {
        return (root, query, cb) -> {
            if (homeTeamId == null) {
                return cb.conjunction();
            }
            return cb.equal(root.join("homeTeam", JoinType.LEFT).get("id"), homeTeamId);
        };
    }

    public static Specification<MatchEntity> withAwayTeamId(Long awayTeamId) {
        return (root, query, cb) -> {
            if (awayTeamId == null) {
                return cb.conjunction();
            }
            return cb.equal(root.join("awayTeam", JoinType.LEFT).get("id"), awayTeamId);
        };
    }

    public static Specification<MatchEntity> withStadiumId(Long stadiumId) {
        return (root, query, cb) -> {
            if (stadiumId == null) {
                return cb.conjunction();
            }
            return cb.equal(root.join("stadium", JoinType.LEFT).get("id"), stadiumId);
        };
    }

    public static Specification<MatchEntity> createdBetween(LocalDateTime after, LocalDateTime before) {
        return (root, query, cb) -> {
            if (after == null && before == null) {
                return cb.conjunction();
            }
            if (after == null) {
                return cb.lessThanOrEqualTo(root.get("createdAt"), before);
            }
            if (before == null) {
                return cb.greaterThanOrEqualTo(root.get("createdAt"), after);
            }
            return cb.between(root.get("createdAt"), after, before);
        };
    }
}
