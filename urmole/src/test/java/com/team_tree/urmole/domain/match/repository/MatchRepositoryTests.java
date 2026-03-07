package com.team_tree.urmole.domain.match.repository;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.time.LocalDate;
import java.time.LocalDateTime;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;
import org.springframework.boot.test.autoconfigure.jdbc.AutoConfigureTestDatabase;
import org.springframework.boot.test.autoconfigure.jdbc.AutoConfigureTestDatabase.Replace;
import org.springframework.test.context.TestPropertySource;
import org.springframework.context.annotation.Import;

import com.team_tree.urmole.domain.match.model.Match;
import com.team_tree.urmole.global.config.QueryDSLConfig;
import com.team_tree.urmole.domain.stadium.model.Stadium;
import com.team_tree.urmole.domain.stadium.repository.StadiumRepository;
import com.team_tree.urmole.domain.team.model.Team;
import com.team_tree.urmole.domain.team.repository.TeamRepository;

@DataJpaTest
@Import(QueryDSLConfig.class)
@AutoConfigureTestDatabase(replace = Replace.NONE)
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

    private Team samsung;
    private Team kia;
    private Team lg;
    private Team lotte;

    private Stadium daeguStadium;
    private Stadium gwangjuStadium;
    private Stadium jamsilStadium;

    private Match samsungVsKia;
    private Match lgVsLotte;

    @SuppressWarnings("null")
    @BeforeEach
    void setUp() {
        matchRepository.deleteAll();
        stadiumRepository.deleteAll();
        teamRepository.deleteAll();

        LocalDateTime now = LocalDateTime.now();
        LocalDate foundationDate = LocalDate.of(2000, 1, 1);

        // Create Teams
        samsung = teamRepository.save(Team.builder()
            .name("삼성")
            .foundationDate(foundationDate)
            .createdAt(now)
            .updatedAt(now)
            .build());

        kia = teamRepository.save(Team.builder()
            .name("KIA")
            .foundationDate(foundationDate)
            .createdAt(now)
            .updatedAt(now)
            .build());

        lg = teamRepository.save(Team.builder()
            .name("LG")
            .foundationDate(foundationDate)
            .createdAt(now)
            .updatedAt(now)
            .build());

        lotte = teamRepository.save(Team.builder()
            .name("롯데")
            .foundationDate(foundationDate)
            .createdAt(now)
            .updatedAt(now)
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
    }

    @Test
    @DisplayName("홈팀, 원정팀, 경기장 ID로 매치 조회 - 성공")
    void findByHomeTimeIdAndAwayTimeIdAndStadiumId_withValidIds_returnsMatch() {
        // When
        var result = matchRepository.findByHomeTimeIdAndAwayTimeIdAndStadiumId(
            samsung.getId(),
            kia.getId(),
            daeguStadium.getId()
        );

        // Then
        assertTrue(result.isPresent());
        assertEquals(samsungVsKia.getId(), result.get().getId());
        assertEquals(samsung.getId(), result.get().getHomeTeam().getId());
        assertEquals(kia.getId(), result.get().getAwayTeam().getId());
        assertEquals(daeguStadium.getId(), result.get().getStadium().getId());
    }

    @Test
    @DisplayName("존재하지 않는 조합으로 조회 - 빈 Optional 반환")
    void findByHomeTimeIdAndAwayTimeIdAndStadiumId_withNoMatch_returnsEmpty() {
        // When
        var result = matchRepository.findByHomeTimeIdAndAwayTimeIdAndStadiumId(
            samsung.getId(),
            lotte.getId(),
            daeguStadium.getId()
        );

        // Then
        assertFalse(result.isPresent());
    }

    @Test
    @DisplayName("홈팀만 일치하고 나머지는 불일치 - 빈 Optional 반환")
    void findByHomeTimeIdAndAwayTimeIdAndStadiumId_withOnlyHomeTeamMatch_returnsEmpty() {
        // When: 홈팀은 같지만 원정팀과 경기장이 다름
        var result = matchRepository.findByHomeTimeIdAndAwayTimeIdAndStadiumId(
            samsung.getId(),
            lotte.getId(),
            daeguStadium.getId()
        );

        // Then
        assertFalse(result.isPresent());
    }

    @Test
    @DisplayName("원정팀만 일치하고 나머지는 불일치 - 빈 Optional 반환")
    void findByHomeTimeIdAndAwayTimeIdAndStadiumId_withOnlyAwayTeamMatch_returnsEmpty() {
        // When: 원정팀은 같지만 홈팀과 경기장이 다름
        var result = matchRepository.findByHomeTimeIdAndAwayTimeIdAndStadiumId(
            lg.getId(),
            kia.getId(),
            daeguStadium.getId()
        );

        // Then
        assertFalse(result.isPresent());
    }

    @Test
    @DisplayName("경기장만 일치하고 나머지는 불일치 - 빈 Optional 반환")
    void findByHomeTimeIdAndAwayTimeIdAndStadiumId_withOnlyStadiumMatch_returnsEmpty() {
        // When: 경기장은 같지만 홈팀과 원정팀이 다름
        var result = matchRepository.findByHomeTimeIdAndAwayTimeIdAndStadiumId(
            lg.getId(),
            lotte.getId(),
            daeguStadium.getId()
        );

        // Then
        assertFalse(result.isPresent());
    }

    @Test
    @DisplayName("같은 팀 조합이지만 다른 경기장 - 빈 Optional 반환")
    void findByHomeTimeIdAndAwayTimeIdAndStadiumId_withSameTeamsDifferentStadium_returnsEmpty() {
        // 같은 삼성 vs KIA 조합이지만 다른 경기장에서 조회
        var result = matchRepository.findByHomeTimeIdAndAwayTimeIdAndStadiumId(
            samsung.getId(),
            kia.getId(),
            gwangjuStadium.getId()
        );

        // Then
        assertFalse(result.isPresent());
    }

    @Test
    @DisplayName("LG vs 롯데 매치 조회 - 성공")
    void findByHomeTimeIdAndAwayTimeIdAndStadiumId_withLgVsLotte_returnsMatch() {
        // When
        var result = matchRepository.findByHomeTimeIdAndAwayTimeIdAndStadiumId(
            lg.getId(),
            lotte.getId(),
            jamsilStadium.getId()
        );

        // Then
        assertTrue(result.isPresent());
        assertEquals(lgVsLotte.getId(), result.get().getId());
        assertEquals(lg.getId(), result.get().getHomeTeam().getId());
        assertEquals(lotte.getId(), result.get().getAwayTeam().getId());
        assertEquals(jamsilStadium.getId(), result.get().getStadium().getId());
    }
}
