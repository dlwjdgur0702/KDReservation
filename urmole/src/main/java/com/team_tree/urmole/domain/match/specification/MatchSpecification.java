package com.team_tree.urmole.domain.match.specification;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

import org.springframework.data.jpa.domain.Specification;

import com.team_tree.urmole.domain.match.model.Match;

import jakarta.persistence.criteria.Predicate;

public class MatchSpecification {

    public static Specification<Match> withKeyword(String keyword) {
        return (root, query, cb) -> {
            if (keyword == null || keyword.isBlank()) {
                return cb.conjunction();
            }

            List<Predicate> predicates = new ArrayList<>();
            String likePattern = "%" + keyword + "%";

            // title 검색
            predicates.add(cb.like(root.get("title"), likePattern));

            // homeTeam.name 검색 (join)
            predicates.add(cb.like(root.join("homeTeam").get("name"), likePattern));

            // awayTeam.name 검색 (join)
            predicates.add(cb.like(root.join("awayTeam").get("name"), likePattern));

            // venue.name 검색 (join - null 체크 포함)
            predicates.add(cb.like(
                cb.coalesce(root.join("venue").get("name"), cb.literal("")),
                likePattern
            ));

            return cb.or(predicates.toArray(new Predicate[0]));
        };
    }

    public static Specification<Match> withTitle(String title) {
        return (root, query, cb) -> {
            if (title == null || title.isBlank()) {
                return cb.conjunction();
            }
            return cb.like(root.get("title"), "%" + title + "%");
        };
    }

    public static Specification<Match> withHomeTeamId(Long homeTeamId) {
        return (root, query, cb) -> {
            if (homeTeamId == null) {
                return cb.conjunction();
            }
            return cb.equal(root.join("homeTeam").get("id"), homeTeamId);
        };
    }

    public static Specification<Match> withAwayTeamId(Long awayTeamId) {
        return (root, query, cb) -> {
            if (awayTeamId == null) {
                return cb.conjunction();
            }
            return cb.equal(root.join("awayTeam").get("id"), awayTeamId);
        };
    }

    public static Specification<Match> withVenueId(Long venueId) {
        return (root, query, cb) -> {
            if (venueId == null) {
                return cb.conjunction();
            }
            return cb.equal(root.join("venue").get("id"), venueId);
        };
    }

    public static Specification<Match> createdBetween(LocalDateTime after, LocalDateTime before) {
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
