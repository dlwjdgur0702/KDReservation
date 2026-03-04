package com.team_tree.urmole.domain.match.repository;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.time.LocalDateTime;
import java.util.List;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;
import org.springframework.boot.test.autoconfigure.jdbc.AutoConfigureTestDatabase;
import org.springframework.boot.test.autoconfigure.jdbc.AutoConfigureTestDatabase.Replace;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.test.context.TestPropertySource;

import com.team_tree.urmole.domain.match.model.Match;
import com.team_tree.urmole.domain.match.specification.MatchSpecification;

@DataJpaTest
@AutoConfigureTestDatabase(replace = Replace.NONE)
@TestPropertySource(properties = {
    "spring.datasource.url=jdbc:h2:mem:testdb;DB_CLOSE_DELAY=-1;MODE=MariaDB",
    "spring.datasource.driver-class-name=org.h2.Driver",
    "spring.jpa.hibernate.ddl-auto=create-drop"
})
class MatchRepositoryTests {

    @Autowired
    private MatchRepository matchRepository;

    private Match match1;
    private Match match2;
    private Match match3;

    @BeforeEach
    void setUp() {
        matchRepository.deleteAll();

        LocalDateTime now = LocalDateTime.now();

        // 테스트 데이터 생성 (ID는 자동 생성됨)
        match1 = Match.builder()
            .title("한화vs롯데")
            .createdAt(now.minusDays(10))
            .updatedAt(now)
            .homeTeam(null)
            .awayTeam(null)
            .stadium(null)
            .build();

        match2 = Match.builder()
            .title("삼성vsKIA")
            .createdAt(now.minusDays(5))
            .updatedAt(now)
            .homeTeam(null)
            .awayTeam(null)
            .stadium(null)
            .build();

        match3 = Match.builder()
            .title("LGvs한화")
            .createdAt(now.minusDays(1))
            .updatedAt(now)
            .homeTeam(null)
            .awayTeam(null)
            .stadium(null)
            .build();

        List<Match> saved = matchRepository.saveAll(List.of(match1, match2, match3));
        match1 = saved.get(0);
        match2 = saved.get(1);
        match3 = saved.get(2);
    }

    @Test
    void searchWithFilters_noFilter_returnsAllMatches() {
        Pageable pageable = PageRequest.of(0, 10);
        Specification<Match> spec = (root, query, cb) -> cb.conjunction();

        Page<Match> result = matchRepository.searchWithFilters(spec, pageable);

        assertEquals(3, result.getTotalElements());
        assertEquals(3, result.getContent().size());
    }

    @Test
    void searchWithFilters_withKeyword_findsMatchingMatches() {
        Pageable pageable = PageRequest.of(0, 10);
        Specification<Match> spec = MatchSpecification.withKeyword("한화");

        Page<Match> result = matchRepository.searchWithFilters(spec, pageable);

        assertEquals(2, result.getTotalElements());
        assertTrue(result.getContent().stream().anyMatch(m -> m.getTitle().contains("한화")));
    }

    @Test
    void searchWithFilters_withTitle_findsMatchingMatches() {
        Pageable pageable = PageRequest.of(0, 10);
        Specification<Match> spec = MatchSpecification.withTitle("삼성");

        Page<Match> result = matchRepository.searchWithFilters(spec, pageable);

        assertEquals(1, result.getTotalElements());
        assertEquals("삼성vsKIA", result.getContent().get(0).getTitle());
    }

    @Test
    void searchWithFilters_withDateRange_findsMatchesInRange() {
        Pageable pageable = PageRequest.of(0, 10);
        LocalDateTime startDate = LocalDateTime.now().minusDays(7);
        LocalDateTime endDate = LocalDateTime.now();

        Specification<Match> spec = MatchSpecification.createdBetween(startDate, endDate);

        Page<Match> result = matchRepository.searchWithFilters(spec, pageable);

        assertEquals(2, result.getTotalElements());
    }

    @Test
    void searchWithFilters_withPagination_returnsCorrectPage() {
        Pageable pageable = PageRequest.of(0, 2);
        Specification<Match> spec = (root, query, cb) -> cb.conjunction();

        Page<Match> result = matchRepository.searchWithFilters(spec, pageable);

        assertEquals(3, result.getTotalElements());
        assertEquals(2, result.getContent().size());
        assertEquals(0, result.getNumber());
    }

    @Test
    void searchWithFilters_withMultipleFilters_appliesAllFilters() {
        Pageable pageable = PageRequest.of(0, 10);
        LocalDateTime startDate = LocalDateTime.now().minusDays(7);
        LocalDateTime endDate = LocalDateTime.now();

        Specification<Match> spec = MatchSpecification.withKeyword("한화")
            .and(MatchSpecification.createdBetween(startDate, endDate));

        Page<Match> result = matchRepository.searchWithFilters(spec, pageable);

        assertEquals(1, result.getTotalElements());
        assertEquals("LGvs한화", result.getContent().get(0).getTitle());
    }

    @Test
    void searchWithFilters_noMatchesFound_returnsEmptyPage() {
        Pageable pageable = PageRequest.of(0, 10);
        Specification<Match> spec = MatchSpecification.withTitle("없는경기");

        Page<Match> result = matchRepository.searchWithFilters(spec, pageable);

        assertEquals(0, result.getTotalElements());
        assertTrue(result.getContent().isEmpty());
    }

    @Test
    void searchWithFilters_withSort_returnsSortedResults() {
        Pageable pageable = PageRequest.of(0, 10,
            org.springframework.data.domain.Sort.by(org.springframework.data.domain.Sort.Direction.DESC, "createdAt"));
        Specification<Match> spec = (root, query, cb) -> cb.conjunction();

        Page<Match> result = matchRepository.searchWithFilters(spec, pageable);

        assertEquals(3, result.getTotalElements());
        // 최신순 정렬 확인 (최신것이 먼저)
        assertEquals("LGvs한화", result.getContent().get(0).getTitle()); // 1일 전
        assertEquals("삼성vsKIA", result.getContent().get(1).getTitle()); // 5일 전
        assertEquals("한화vs롯데", result.getContent().get(2).getTitle()); // 10일 전
    }
}
