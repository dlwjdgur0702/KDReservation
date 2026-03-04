package com.team_tree.urmole.domain.match.specification;

import java.time.LocalDateTime;

import org.junit.jupiter.api.Test;
import org.springframework.data.jpa.domain.Specification;

import com.team_tree.urmole.domain.match.model.Match;

import static org.junit.jupiter.api.Assertions.assertNotNull;

class MatchSpecificationTests {

    @Test
    void withKeyword_null_returnsConjunction() {
        Specification<Match> spec = MatchSpecification.withKeyword(null);
        assertNotNull(spec);
    }

    @Test
    void withKeyword_blank_returnsConjunction() {
        Specification<Match> spec = MatchSpecification.withKeyword("   ");
        assertNotNull(spec);
    }

    @Test
    void withKeyword_valid_returnsSpecification() {
        Specification<Match> spec = MatchSpecification.withKeyword("한화");
        assertNotNull(spec);
    }

    @Test
    void withTitle_null_returnsConjunction() {
        Specification<Match> spec = MatchSpecification.withTitle(null);
        assertNotNull(spec);
    }

    @Test
    void withTitle_valid_returnsSpecification() {
        Specification<Match> spec = MatchSpecification.withTitle("한화vs롯데");
        assertNotNull(spec);
    }

    @Test
    void withHomeTeamId_null_returnsConjunction() {
        Specification<Match> spec = MatchSpecification.withHomeTeamId(null);
        assertNotNull(spec);
    }

    @Test
    void withHomeTeamId_valid_returnsSpecification() {
        Specification<Match> spec = MatchSpecification.withHomeTeamId(1L);
        assertNotNull(spec);
    }

    @Test
    void withAwayTeamId_null_returnsConjunction() {
        Specification<Match> spec = MatchSpecification.withAwayTeamId(null);
        assertNotNull(spec);
    }

    @Test
    void withAwayTeamId_valid_returnsSpecification() {
        Specification<Match> spec = MatchSpecification.withAwayTeamId(2L);
        assertNotNull(spec);
    }

    @Test
    void withStadiumId_null_returnsConjunction() {
        Specification<Match> spec = MatchSpecification.withStadiumId(null);
        assertNotNull(spec);
    }

    @Test
    void withStadiumId_valid_returnsSpecification() {
        Specification<Match> spec = MatchSpecification.withStadiumId(1L);
        assertNotNull(spec);
    }

    @Test
    void createdBetween_bothNull_returnsConjunction() {
        Specification<Match> spec = MatchSpecification.createdBetween(null, null);
        assertNotNull(spec);
    }

    @Test
    void createdBetween_onlyAfter_returnsSpecification() {
        Specification<Match> spec = MatchSpecification.createdBetween(
            LocalDateTime.of(2024, 1, 1, 0, 0),
            null
        );
        assertNotNull(spec);
    }

    @Test
    void createdBetween_onlyBefore_returnsSpecification() {
        Specification<Match> spec = MatchSpecification.createdBetween(
            null,
            LocalDateTime.of(2024, 12, 31, 23, 59)
        );
        assertNotNull(spec);
    }

    @Test
    void createdBetween_bothValid_returnsSpecification() {
        Specification<Match> spec = MatchSpecification.createdBetween(
            LocalDateTime.of(2024, 1, 1, 0, 0),
            LocalDateTime.of(2024, 12, 31, 23, 59)
        );
        assertNotNull(spec);
    }
}
