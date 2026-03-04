package com.team_tree.urmole.domain.match.repository;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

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
import org.springframework.data.jpa.repository.config.EnableJpaRepositories;

import com.team_tree.urmole.domain.match.model.Match;
import com.team_tree.urmole.domain.match.specification.MatchSpecification;
import com.team_tree.urmole.domain.team.model.Team;
import com.team_tree.urmole.domain.team.repository.TeamRepository;
import com.team_tree.urmole.domain.stadium.model.Stadium;
import com.team_tree.urmole.domain.stadium.repository.StadiumRepository;

@DataJpaTest
@AutoConfigureTestDatabase(replace = Replace.NONE)
@EnableJpaRepositories(basePackages = {
    "com.team_tree.urmole.domain.match.repository",
    "com.team_tree.urmole.domain.team.repository",
    "com.team_tree.urmole.domain.stadium.repository"
})
@TestPropertySource(properties = {
    "spring.datasource.url=jdbc:h2:mem:testdb;DB_CLOSE_DELAY=-1;MODE=MariaDB",
    "spring.datasource.driver-class-name=org.h2.Driver",
    "spring.jpa.hibernate.ddl-auto=create-drop"
})
class MatchRepositoryTests {

    @Autowired
    private MatchRepository matchRepository;

    @Autowired
    private TeamRepository teamRepository;

    @Autowired
    private StadiumRepository stadiumRepository;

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

    @Test
    void save_withHomeTeamAwayTeamAndStadium_savesAllRelationships() {
        // Given: 홈팀, 어웨이팀, 경기장 생성
        LocalDateTime now = LocalDateTime.now();

        Team homeTeam = Team.builder()
            .name("한화")
            .foundationDate(now.minusYears(30))
            .createAt(now)
            .updateAt(now)
            .build();

        Team awayTeam = Team.builder()
            .name("롯데")
            .foundationDate(now.minusYears(35))
            .createAt(now)
            .updateAt(now)
            .build();

        Stadium stadium = Stadium.builder()
            .name("한화생명이글스파크")
            .address("대전시 서구 둔산로 100")
            .totalSeats(13000)
            .team(homeTeam)
            .createdAt(now)
            .updatedAt(now)
            .build();

        // 먼저 Team과 Stadium 저장 (영속성 컨텍스트에 등록)
        Team savedHomeTeam = teamRepository.save(homeTeam);
        Team savedAwayTeam = teamRepository.save(awayTeam);
        Stadium savedStadium = stadiumRepository.save(stadium);

        // When: Match 생성 및 저장
        Match match = Match.builder()
            .title("한화vs롯데")
            .createdAt(now)
            .updatedAt(now)
            .homeTeam(savedHomeTeam)
            .awayTeam(savedAwayTeam)
            .stadium(savedStadium)
            .build();

        Match savedMatch = matchRepository.save(match);

        // Then: 저장된 Match와 연관관계 검증
        Match foundMatch = matchRepository.findById(savedMatch.getId()).orElseThrow();

        assertEquals("한화vs롯데", foundMatch.getTitle());
        assertEquals("한화", foundMatch.getHomeTeam().getName());
        assertEquals("롯데", foundMatch.getAwayTeam().getName());
        assertEquals("한화생명이글스파크", foundMatch.getStadium().getName());
        assertEquals("대전시 서구 둔산로 100", foundMatch.getStadium().getAddress());
    }

    @Test
    void findByHomeTimeIdAndAwayTimeIdAndStadiumId_withExistingMatch_returnsMatch() {
        // Given: 홈팀, 어웨이팀, 경기장, Match 생성 및 저장
        LocalDateTime now = LocalDateTime.now();

        Team homeTeam = Team.builder()
            .name("한화")
            .foundationDate(now.minusYears(30))
            .createAt(now)
            .updateAt(now)
            .build();

        Team awayTeam = Team.builder()
            .name("롯데")
            .foundationDate(now.minusYears(35))
            .createAt(now)
            .updateAt(now)
            .build();

        Team otherTeam = Team.builder()
            .name("삼성")
            .foundationDate(now.minusYears(40))
            .createAt(now)
            .updateAt(now)
            .build();

        Stadium stadium = Stadium.builder()
            .name("한화생명이글스파크")
            .address("대전시 서구 둔산로 100")
            .totalSeats(13000)
            .team(homeTeam)
            .createdAt(now)
            .updatedAt(now)
            .build();

        Stadium otherStadium = Stadium.builder()
            .name("사직야구장")
            .address("부산시 동래구 사직로 100")
            .totalSeats(25000)
            .team(awayTeam)
            .createdAt(now)
            .updatedAt(now)
            .build();

        Team savedHomeTeam = teamRepository.save(homeTeam);
        Team savedAwayTeam = teamRepository.save(awayTeam);
        Team savedOtherTeam = teamRepository.save(otherTeam);
        Stadium savedStadium = stadiumRepository.save(stadium);
        Stadium savedOtherStadium = stadiumRepository.save(otherStadium);

        // 찾을 Match
        Match targetMatch = Match.builder()
            .title("한화vs롯데@한화생명이글스파크")
            .createdAt(now)
            .updatedAt(now)
            .homeTeam(savedHomeTeam)
            .awayTeam(savedAwayTeam)
            .stadium(savedStadium)
            .build();

        // 다른 조합의 Match들
        Match otherMatch1 = Match.builder()
            .title("삼성vs롯데@사직야구장")
            .createdAt(now)
            .updatedAt(now)
            .homeTeam(savedOtherTeam)
            .awayTeam(savedAwayTeam)
            .stadium(savedOtherStadium)
            .build();

        Match otherMatch2 = Match.builder()
            .title("한화vs삼성@한화생명이글스파크")
            .createdAt(now)
            .updatedAt(now)
            .homeTeam(savedHomeTeam)
            .awayTeam(savedOtherTeam)
            .stadium(savedStadium)
            .build();

        matchRepository.saveAll(List.of(targetMatch, otherMatch1, otherMatch2));

        // When: homeTeamId, awayTeamId, stadiumId로 검색
        Optional<Match> result = matchRepository.findByHomeTimeIdAndAwayTimeIdAndStadiumId(
            savedHomeTeam.getId(),
            savedAwayTeam.getId(),
            savedStadium.getId()
        );

        // Then: 정확히 일치하는 Match 반환
        assertTrue(result.isPresent());
        assertEquals("한화vs롯데@한화생명이글스파크", result.get().getTitle());
        assertEquals(savedHomeTeam.getId(), result.get().getHomeTeam().getId());
        assertEquals(savedAwayTeam.getId(), result.get().getAwayTeam().getId());
        assertEquals(savedStadium.getId(), result.get().getStadium().getId());
    }

    @Test
    void findByHomeTimeIdAndAwayTimeIdAndStadiumId_withNoMatch_returnsEmpty() {
        // Given: 존재하지 않는 ID 조합
        Long nonExistentHomeTeamId = 999L;
        Long nonExistentAwayTeamId = 888L;
        Long nonExistentStadiumId = 777L;

        // When: 존재하지 않는 조합으로 검색
        Optional<Match> result = matchRepository.findByHomeTimeIdAndAwayTimeIdAndStadiumId(
            nonExistentHomeTeamId,
            nonExistentAwayTeamId,
            nonExistentStadiumId
        );

        // Then: 빈 Optional 반환
        assertTrue(result.isEmpty());
    }
}
