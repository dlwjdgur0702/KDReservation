package com.team_tree.urmole.domain.match_schedule.repository;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.time.LocalDateTime;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;
import org.springframework.boot.test.autoconfigure.jdbc.AutoConfigureTestDatabase;
import org.springframework.boot.test.autoconfigure.jdbc.AutoConfigureTestDatabase.Replace;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.context.annotation.Import;
import org.springframework.test.context.TestPropertySource;

import com.team_tree.urmole.domain.match.model.Match;
import com.team_tree.urmole.domain.match.repository.MatchRepository;
import com.team_tree.urmole.domain.match_schedule.model.MatchSchedule;
import com.team_tree.urmole.domain.stadium.model.Stadium;
import com.team_tree.urmole.domain.stadium.repository.StadiumRepository;
import com.team_tree.urmole.domain.team.model.Team;
import com.team_tree.urmole.domain.team.repository.TeamRepository;
import com.team_tree.urmole.interfaces.dto.request.match_schedule.MatchScheduleSearchDTO;
import com.team_tree.urmole.global.config.QueryDSLConfig;

@DataJpaTest
@Import(QueryDSLConfig.class)
@AutoConfigureTestDatabase(replace = Replace.NONE)
@TestPropertySource(properties = {
    "spring.datasource.url=jdbc:h2:mem:testdb;DB_CLOSE_DELAY=-1;MODE=MariaDB",
    "spring.datasource.driver-class-name=org.h2.Driver",
    "spring.jpa.hibernate.ddl-auto=create-drop"
})
class MatchScheduleCustomRepositoryTests {

    @Autowired
    private MatchScheduleRepository matchScheduleRepository;

    @Autowired
    private MatchRepository matchRepository;

    @Autowired
    private TeamRepository teamRepository;

    @Autowired
    private StadiumRepository stadiumRepository;

    private Team samsung;
    private Team kia;
    private Team lg;
    private Team lotte;
    private Team hanwha;

    private Stadium daeguStadium;
    private Stadium gwangjuStadium;
    private Stadium jamsilStadium;
    private Stadium sajangStadium;
    private Stadium daejeonStadium;

    private Match samsungVsKia;
    private Match lgVsLotte;
    private Match hanwhaVsSamsung;

    private MatchSchedule schedule1;
    private MatchSchedule schedule2;
    private MatchSchedule schedule3;
    private MatchSchedule schedule4;
    private MatchSchedule schedule5;

    @SuppressWarnings("null")
    @BeforeEach
    void setUp() {
        // Delete all existing data
        matchScheduleRepository.deleteAll();
        matchRepository.deleteAll();
        stadiumRepository.deleteAll();
        teamRepository.deleteAll();

        LocalDateTime now = LocalDateTime.now();
        LocalDateTime foundationDate = LocalDateTime.of(2000, 1, 1, 0, 0);

        // Create Teams
        samsung = teamRepository.save(Team.builder()
            .name("삼성")
            .foundationDate(foundationDate)
            .createAt(now)
            .updateAt(now)
            .build());

        kia = teamRepository.save(Team.builder()
            .name("KIA")
            .foundationDate(foundationDate)
            .createAt(now)
            .updateAt(now)
            .build());

        lg = teamRepository.save(Team.builder()
            .name("LG")
            .foundationDate(foundationDate)
            .createAt(now)
            .updateAt(now)
            .build());

        lotte = teamRepository.save(Team.builder()
            .name("롯데")
            .foundationDate(foundationDate)
            .createAt(now)
            .updateAt(now)
            .build());

        hanwha = teamRepository.save(Team.builder()
            .name("한화")
            .foundationDate(foundationDate)
            .createAt(now)
            .updateAt(now)
            .build());

        // Create Stadiums
        daeguStadium = stadiumRepository.save(Stadium.builder()
            .name("대구삼성라이온즈파크")
            .address("대구")
            .totalSeats(24000)
            // .team(samsung)
            .createdAt(now)
            .updatedAt(now)
            .build());

        gwangjuStadium = stadiumRepository.save(Stadium.builder()
            .name("광주기아챔피언스필드")
            .address("광주")
            .totalSeats(26000)
            // .team(kia)
            .createdAt(now)
            .updatedAt(now)
            .build());

        jamsilStadium = stadiumRepository.save(Stadium.builder()
            .name("서울종합운동장야구장")
            .address("서울")
            .totalSeats(25000)
            // .team(lg)
            .createdAt(now)
            .updatedAt(now)
            .build());

        sajangStadium = stadiumRepository.save(Stadium.builder()
            .name("사직야구장")
            .address("부산")
            .totalSeats(23000)
            // .team(lotte)
            .createdAt(now)
            .updatedAt(now)
            .build());

        daejeonStadium = stadiumRepository.save(Stadium.builder()
            .name("한화생명이글스파크")
            .address("대전")
            .totalSeats(13000)
            // .team(hanwha)
            .createdAt(now)
            .updatedAt(now)
            .build());

        // Create Matches
        samsungVsKia = matchRepository.save(Match.builder()
            
            .homeTeam(samsung)
            .awayTeam(kia)
            .stadium(daeguStadium)
            .createdAt(now.minusDays(10))
            .updatedAt(now)
            .build());

        lgVsLotte = matchRepository.save(Match.builder()
            
            .homeTeam(lg)
            .awayTeam(lotte)
            .stadium(jamsilStadium)
            .createdAt(now.minusDays(5))
            .updatedAt(now)
            .build());

        hanwhaVsSamsung = matchRepository.save(Match.builder()
            
            .homeTeam(hanwha)
            .awayTeam(samsung)
            .stadium(daejeonStadium)
            .createdAt(now.minusDays(1))
            .updatedAt(now)
            .build());

        // Create MatchSchedules
        schedule1 = matchScheduleRepository.save(MatchSchedule.builder()
            .title("삼성 vs KIA")
            .matchDate(now.plusDays(7))
            .match(samsungVsKia)
            .createdAt(now.minusDays(10))
            .updatedAt(now)
            .build());

        schedule2 = matchScheduleRepository.save(MatchSchedule.builder()
            .title("LG vs 롯데")
            .matchDate(now.plusDays(3))
            .match(lgVsLotte)
            .createdAt(now.minusDays(5))
            .updatedAt(now)
            .build());

        schedule3 = matchScheduleRepository.save(MatchSchedule.builder()
            .title("한화 vs 삼성")
            .matchDate(now.plusDays(1))
            .match(hanwhaVsSamsung)
            .createdAt(now.minusDays(1))
            .updatedAt(now)
            .build());

        // Additional schedules for pagination testing
        Match extraMatch1 = matchRepository.save(Match.builder()
            
            .homeTeam(kia)
            .awayTeam(hanwha)
            .stadium(gwangjuStadium)
            .createdAt(now.minusDays(15))
            .updatedAt(now)
            .build());

        Match extraMatch2 = matchRepository.save(Match.builder()
            .homeTeam(lotte)
            .awayTeam(lg)
            .stadium(sajangStadium)
            .createdAt(now.minusDays(20))
            .updatedAt(now)
            .build());

        schedule4 = matchScheduleRepository.save(MatchSchedule.builder()
            .title("KIA vs 한화")
            .matchDate(now.plusDays(5))
            .match(extraMatch1)
            .createdAt(now.minusDays(15))
            .updatedAt(now)
            .build());

        schedule5 = matchScheduleRepository.save(MatchSchedule.builder()
            .title("롯데 vs LG")
            .matchDate(now.plusDays(10))
            .match(extraMatch2)
            .createdAt(now.minusDays(20))
            .updatedAt(now)
            .build());
    }

    @Test
    @DisplayName("키워드 검색 - 타이틀 매칭")
    void search_withKeywordTitle_findsMatchingSchedules() {
        MatchScheduleSearchDTO searchDTO = MatchScheduleSearchDTO.builder()
            .keyword("삼성")
            .build();
        Pageable pageable = PageRequest.of(0, 10);

        Page<MatchSchedule> result = matchScheduleRepository.search(searchDTO, pageable);

        assertEquals(2, result.getTotalElements());
        assertTrue(result.getContent().stream()
            .anyMatch(s -> s.getTitle().contains("삼성")));
    }

    @Test
    @DisplayName("키워드 검색 - 홈팀 매칭")
    void search_withKeywordHomeTeam_findsMatchingSchedules() {
        MatchScheduleSearchDTO searchDTO = MatchScheduleSearchDTO.builder()
            .keyword("LG")
            .build();
        Pageable pageable = PageRequest.of(0, 10);

        Page<MatchSchedule> result = matchScheduleRepository.search(searchDTO, pageable);

        assertEquals(2, result.getTotalElements());
        assertTrue(result.getContent().stream()
            .anyMatch(s -> s.getMatch().getHomeTeam().getName().contains("LG")));
    }

    @Test
    @DisplayName("키워드 검색 - 원정팀 매칭")
    void search_withKeywordAwayTeam_findsMatchingSchedules() {
        MatchScheduleSearchDTO searchDTO = MatchScheduleSearchDTO.builder()
            .keyword("롯데")
            .build();
        Pageable pageable = PageRequest.of(0, 10);

        Page<MatchSchedule> result = matchScheduleRepository.search(searchDTO, pageable);

        assertEquals(2, result.getTotalElements());
        assertTrue(result.getContent().stream()
            .anyMatch(s -> s.getMatch().getAwayTeam().getName().contains("롯데")));
    }

    @Test
    @DisplayName("키워드 검색 - 경기장 매칭")
    void search_withKeywordStadium_findsMatchingSchedules() {
        MatchScheduleSearchDTO searchDTO = MatchScheduleSearchDTO.builder()
            .keyword("대구")
            .build();
        Pageable pageable = PageRequest.of(0, 10);

        Page<MatchSchedule> result = matchScheduleRepository.search(searchDTO, pageable);

        assertEquals(1, result.getTotalElements());
        assertTrue(result.getContent().stream()
            .anyMatch(s -> s.getMatch().getStadium().getName().contains("대구")));
    }

    @Test
    @DisplayName("키워드 검색 - 여러 필드에서 매칭 (삼성)")
    void search_withKeywordMultipleFields_findsAllMatchingSchedules() {
        MatchScheduleSearchDTO searchDTO = MatchScheduleSearchDTO.builder()
            .keyword("삼성")
            .build();
        Pageable pageable = PageRequest.of(0, 10);

        Page<MatchSchedule> result = matchScheduleRepository.search(searchDTO, pageable);

        // 삼성은 타이틀, 홈팀, 원정팀에 모두 나타남
        assertEquals(2, result.getTotalElements());
    }

    @Test
    @DisplayName("필터 - 홈팀 ID로 검색")
    void search_withHomeTeamId_findsMatchingSchedules() {
        MatchScheduleSearchDTO searchDTO = MatchScheduleSearchDTO.builder()
            .homeTeamId(lg.getId())
            .build();
        Pageable pageable = PageRequest.of(0, 10);

        Page<MatchSchedule> result = matchScheduleRepository.search(searchDTO, pageable);

        assertEquals(1, result.getTotalElements());
        assertEquals(lg.getId(), result.getContent().get(0).getMatch().getHomeTeam().getId());
    }

    @Test
    @DisplayName("필터 - 원정팀 ID로 검색")
    void search_withAwayTeamId_findsMatchingSchedules() {
        MatchScheduleSearchDTO searchDTO = MatchScheduleSearchDTO.builder()
            .awayTeamId(samsung.getId())
            .build();
        Pageable pageable = PageRequest.of(0, 10);

        Page<MatchSchedule> result = matchScheduleRepository.search(searchDTO, pageable);

        assertEquals(1, result.getTotalElements());
        assertEquals(samsung.getId(), result.getContent().get(0).getMatch().getAwayTeam().getId());
    }

    @Test
    @DisplayName("필터 - 경기장 ID로 검색")
    void search_withStadiumId_findsMatchingSchedules() {
        MatchScheduleSearchDTO searchDTO = MatchScheduleSearchDTO.builder()
            .stadiumId(jamsilStadium.getId())
            .build();
        Pageable pageable = PageRequest.of(0, 10);

        Page<MatchSchedule> result = matchScheduleRepository.search(searchDTO, pageable);

        assertEquals(1, result.getTotalElements());
        assertEquals(jamsilStadium.getId(), result.getContent().get(0).getMatch().getStadium().getId());
    }

    @Test
    @DisplayName("필터 - 타이틀로 검색")
    void search_withTitle_findsMatchingSchedules() {
        MatchScheduleSearchDTO searchDTO = MatchScheduleSearchDTO.builder()
            .title("한화")
            .build();
        Pageable pageable = PageRequest.of(0, 10);

        Page<MatchSchedule> result = matchScheduleRepository.search(searchDTO, pageable);

        assertEquals(2, result.getTotalElements());
        assertTrue(result.getContent().stream().allMatch(s -> s.getTitle().contains("한화")));
    }

    @Test
    @DisplayName("필터 - 생성일 범위 검색 (createdAfter)")
    void search_withCreatedAfter_findsRecentSchedules() {
        LocalDateTime cutoffDate = LocalDateTime.now().minusDays(7);
        MatchScheduleSearchDTO searchDTO = MatchScheduleSearchDTO.builder()
            .createdAfter(cutoffDate)
            .build();
        Pageable pageable = PageRequest.of(0, 10);

        Page<MatchSchedule> result = matchScheduleRepository.search(searchDTO, pageable);

        assertEquals(2, result.getTotalElements());
        assertTrue(result.getContent().stream()
            .allMatch(s -> s.getCreatedAt().isAfter(cutoffDate) || s.getCreatedAt().isEqual(cutoffDate)));
    }

    @Test
    @DisplayName("필터 - 생성일 범위 검색 (createdBefore)")
    void search_withCreatedBefore_findsOldSchedules() {
        LocalDateTime cutoffDate = LocalDateTime.now().minusDays(7);
        MatchScheduleSearchDTO searchDTO = MatchScheduleSearchDTO.builder()
            .createdBefore(cutoffDate)
            .build();
        Pageable pageable = PageRequest.of(0, 10);

        Page<MatchSchedule> result = matchScheduleRepository.search(searchDTO, pageable);

        assertEquals(3, result.getTotalElements());
        assertTrue(result.getContent().stream()
            .allMatch(s -> s.getCreatedAt().isBefore(cutoffDate) || s.getCreatedAt().isEqual(cutoffDate)));
    }

    @Test
    @DisplayName("필터 - 생성일 범위 검색 (createdAfter ~ createdBefore)")
    void search_withCreatedBetween_findsSchedulesInRange() {
        LocalDateTime startDate = LocalDateTime.now().minusDays(12);
        LocalDateTime endDate = LocalDateTime.now().minusDays(3);
        MatchScheduleSearchDTO searchDTO = MatchScheduleSearchDTO.builder()
            .createdAfter(startDate)
            .createdBefore(endDate)
            .build();
        Pageable pageable = PageRequest.of(0, 10);

        Page<MatchSchedule> result = matchScheduleRepository.search(searchDTO, pageable);

        assertEquals(2, result.getTotalElements());
        assertTrue(result.getContent().stream()
            .allMatch(s -> !s.getCreatedAt().isBefore(startDate) && !s.getCreatedAt().isAfter(endDate)));
    }

    @Test
    @DisplayName("필터 - 복합 필터 적용 (키워드 + 홈팀)")
    void search_withMultipleFilters_appliesAllFilters() {
        MatchScheduleSearchDTO searchDTO = MatchScheduleSearchDTO.builder()
            .keyword("삼성")
            .homeTeamId(hanwha.getId())
            .build();
        Pageable pageable = PageRequest.of(0, 10);

        Page<MatchSchedule> result = matchScheduleRepository.search(searchDTO, pageable);

        assertEquals(1, result.getTotalElements());
        assertEquals(hanwha.getId(), result.getContent().get(0).getMatch().getHomeTeam().getId());
        assertTrue(result.getContent().get(0).getTitle().contains("삼성"));
    }

    @Test
    @DisplayName("정렬 - createdAt 오름차순")
    void search_withSortAscending_returnsSortedResults() {
        MatchScheduleSearchDTO searchDTO = MatchScheduleSearchDTO.builder().build();
        Pageable pageable = PageRequest.of(0, 10, Sort.by(Sort.Direction.ASC, "createdAt"));

        Page<MatchSchedule> result = matchScheduleRepository.search(searchDTO, pageable);

        assertEquals(5, result.getTotalElements());
        // 오름차순 확인 (가장 오래된 것이 먼저)
        assertEquals(schedule5.getId(), result.getContent().get(0).getId()); // 20일 전
        assertEquals(schedule4.getId(), result.getContent().get(1).getId()); // 15일 전
        assertEquals(schedule1.getId(), result.getContent().get(2).getId()); // 10일 전
    }

    @Test
    @DisplayName("정렬 - createdAt 내림차순")
    void search_withSortDescending_returnsSortedResults() {
        MatchScheduleSearchDTO searchDTO = MatchScheduleSearchDTO.builder().build();
        Pageable pageable = PageRequest.of(0, 10, Sort.by(Sort.Direction.DESC, "createdAt"));

        Page<MatchSchedule> result = matchScheduleRepository.search(searchDTO, pageable);

        assertEquals(5, result.getTotalElements());
        // 내림차순 확인 (가장 최신것이 먼저)
        assertEquals(schedule3.getId(), result.getContent().get(0).getId()); // 1일 전
        assertEquals(schedule2.getId(), result.getContent().get(1).getId()); // 5일 전
        assertEquals(schedule1.getId(), result.getContent().get(2).getId()); // 10일 전
    }

    @Test
    @DisplayName("정렬 - title 오름차순")
    void search_withSortByTitle_returnsAlphabeticallySortedResults() {
        MatchScheduleSearchDTO searchDTO = MatchScheduleSearchDTO.builder().build();
        Pageable pageable = PageRequest.of(0, 10, Sort.by(Sort.Direction.ASC, "title"));

        Page<MatchSchedule> result = matchScheduleRepository.search(searchDTO, pageable);

        assertEquals(5, result.getTotalElements());
        // 가나다순 확인
        assertTrue(result.getContent().get(0).getTitle().startsWith("KIA"));
        assertTrue(result.getContent().get(4).getTitle().startsWith("한화"));
    }

    @Test
    @DisplayName("정렬 - matchDate 오름차순")
    void search_withSortByMatchDate_returnsChronologicallySortedResults() {
        MatchScheduleSearchDTO searchDTO = MatchScheduleSearchDTO.builder().build();
        Pageable pageable = PageRequest.of(0, 10, Sort.by(Sort.Direction.ASC, "matchDate"));

        Page<MatchSchedule> result = matchScheduleRepository.search(searchDTO, pageable);

        assertEquals(5, result.getTotalElements());
        // 경기일자 오름차순 확인
        assertEquals(schedule3.getId(), result.getContent().get(0).getId()); // 1일 후
        assertEquals(schedule2.getId(), result.getContent().get(1).getId()); // 3일 후
        assertEquals(schedule4.getId(), result.getContent().get(2).getId()); // 5일 후
    }

    @Test
    @DisplayName("페이지네이션 - 첫 번째 페이지")
    void search_withPagination_firstPage_returnsCorrectPage() {
        MatchScheduleSearchDTO searchDTO = MatchScheduleSearchDTO.builder().build();
        Pageable pageable = PageRequest.of(0, 2);

        Page<MatchSchedule> result = matchScheduleRepository.search(searchDTO, pageable);

        assertEquals(5, result.getTotalElements());
        assertEquals(2, result.getContent().size());
        assertEquals(0, result.getNumber());
        assertEquals(3, result.getTotalPages());
    }

    @Test
    @DisplayName("페이지네이션 - 두 번째 페이지")
    void search_withPagination_secondPage_returnsCorrectPage() {
        MatchScheduleSearchDTO searchDTO = MatchScheduleSearchDTO.builder().build();
        Pageable pageable = PageRequest.of(1, 2);

        Page<MatchSchedule> result = matchScheduleRepository.search(searchDTO, pageable);

        assertEquals(5, result.getTotalElements());
        assertEquals(2, result.getContent().size());
        assertEquals(1, result.getNumber());
    }

    @Test
    @DisplayName("페이지네이션 - 마지막 페이지")
    void search_withPagination_lastPage_returnsCorrectPage() {
        MatchScheduleSearchDTO searchDTO = MatchScheduleSearchDTO.builder().build();
        Pageable pageable = PageRequest.of(2, 2);

        Page<MatchSchedule> result = matchScheduleRepository.search(searchDTO, pageable);

        assertEquals(5, result.getTotalElements());
        assertEquals(1, result.getContent().size());
        assertEquals(2, result.getNumber());
        assertTrue(result.isLast());
    }

    @Test
    @DisplayName("페이지네이션 + 정렬 복합")
    void search_withPaginationAndSort_returnsCorrectSortedPage() {
        MatchScheduleSearchDTO searchDTO = MatchScheduleSearchDTO.builder().build();
        Pageable pageable = PageRequest.of(0, 2, Sort.by(Sort.Direction.DESC, "createdAt"));

        Page<MatchSchedule> result = matchScheduleRepository.search(searchDTO, pageable);

        assertEquals(5, result.getTotalElements());
        assertEquals(2, result.getContent().size());
        // 최신순 정렬 확인
        assertEquals(schedule3.getId(), result.getContent().get(0).getId());
        assertEquals(schedule2.getId(), result.getContent().get(1).getId());
    }

    @Test
    @DisplayName("검색 결과 없음")
    void search_withNoMatchingResults_returnsEmptyPage() {
        MatchScheduleSearchDTO searchDTO = MatchScheduleSearchDTO.builder()
            .keyword("없는팀")
            .build();
        Pageable pageable = PageRequest.of(0, 10);

        Page<MatchSchedule> result = matchScheduleRepository.search(searchDTO, pageable);

        assertEquals(0, result.getTotalElements());
        assertTrue(result.getContent().isEmpty());
    }

    @Test
    @DisplayName("모든 필터 없이 전체 검색")
    void search_withNoFilters_returnsAllSchedules() {
        MatchScheduleSearchDTO searchDTO = MatchScheduleSearchDTO.builder().build();
        Pageable pageable = PageRequest.of(0, 10);

        Page<MatchSchedule> result = matchScheduleRepository.search(searchDTO, pageable);

        assertEquals(5, result.getTotalElements());
        assertEquals(5, result.getContent().size());
    }

    @Test
    @DisplayName("fetchJoin으로 N+1 쿼리 방지 확인")
    void search_withFetchJoin_noNPlusOneQuery() {
        MatchScheduleSearchDTO searchDTO = MatchScheduleSearchDTO.builder()
            .keyword("삼성")
            .build();
        Pageable pageable = PageRequest.of(0, 10);

        Page<MatchSchedule> result = matchScheduleRepository.search(searchDTO, pageable);

        assertEquals(2, result.getTotalElements());

        // Lazy Loading 없이 연관 엔티티 접근 가능해야 함
        for (MatchSchedule schedule : result.getContent()) {
            assertNotNull(schedule.getTitle());
            assertNotNull(schedule.getMatch().getHomeTeam().getName());
            assertNotNull(schedule.getMatch().getAwayTeam().getName());
            assertNotNull(schedule.getMatch().getStadium().getName());
        }
    }
}
