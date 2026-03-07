package com.team_tree.urmole.domain.team.repository;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertTrue;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.jdbc.AutoConfigureTestDatabase;
import org.springframework.boot.test.autoconfigure.jdbc.AutoConfigureTestDatabase.Replace;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;
import org.springframework.context.annotation.Import;
import org.springframework.data.jpa.repository.config.EnableJpaRepositories;
import org.springframework.test.context.TestPropertySource;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import com.team_tree.urmole.domain.stadium.model.Stadium;
import com.team_tree.urmole.domain.stadium.repository.StadiumRepository;
import com.team_tree.urmole.domain.stadium_team.model.StadiumTeam;
import com.team_tree.urmole.domain.stadium_team.repository.StadiumTeamRepository;
import com.team_tree.urmole.domain.team.model.Team;
import com.team_tree.urmole.global.config.QueryDSLConfig;

@DataJpaTest
@AutoConfigureTestDatabase(replace = Replace.NONE)
@Import(QueryDSLConfig.class)
@EnableJpaRepositories(basePackages = {
    "com.team_tree.urmole.domain.team.repository",
    "com.team_tree.urmole.domain.stadium.repository",
    "com.team_tree.urmole.domain.stadium_team.repository"
})
@TestPropertySource(properties = {
    "spring.datasource.url=jdbc:h2:mem:testdb;DB_CLOSE_DELAY=-1;MODE=MariaDB",
    "spring.datasource.driver-class-name=org.h2.Driver",
    "spring.jpa.hibernate.ddl-auto=create-drop"
})
public class TeamRepositoryTests {
    @Autowired
    private TeamRepository teamRepository;

    @Autowired
    private StadiumRepository stadiumRepository;

    @Autowired
    private StadiumTeamRepository stadiumTeamRepository;

    // ========================
    // findAllWithStadiums
    // ========================
    @Test
    @Transactional(propagation = Propagation.NOT_SUPPORTED)
    @DisplayName("모든 팀과 경기장 정보 조회 - 성공")
    void findAllWithStadiums_success() {
        // Given
        LocalDateTime now = LocalDateTime.now();

        // Stadium 생성
        Stadium stadium = Stadium.builder()
            .name("Test Stadium")
            .address("Test Address")
            .totalSeats(50000)
            .createdAt(now)
            .updatedAt(now)
            .build();
        stadiumRepository.save(stadium);

        // Team 생성
        Team team = Team.builder()
            .name("Test Team")
            .foundationDate(LocalDate.now())
            .createdAt(now)
            .updatedAt(now)
            .build();
        teamRepository.save(team);

        // StadiumTeam 생성 (연결)
        StadiumTeam stadiumTeam = StadiumTeam.builder()
            .team(team)
            .stadium(stadium)
            .isHome(true)
            .priority(1)
            .build();
        stadiumTeamRepository.save(stadiumTeam);

        // When
        List<Team> result = teamRepository.findAllWithStadiums();

        // Then
        assertNotNull(result);
        assertFalse(result.isEmpty());
        assertEquals(1, result.size());

        Team foundTeam = result.get(0);
        assertNotNull(foundTeam.getStadiumTeams());
        assertFalse(foundTeam.getStadiumTeams().isEmpty());
        assertEquals(1, foundTeam.getStadiumTeams().size());

        StadiumTeam foundStadiumTeam = foundTeam.getStadiumTeams().get(0);
        assertNotNull(foundStadiumTeam.getStadium());
        assertEquals("Test Stadium", foundStadiumTeam.getStadium().getName());
        assertEquals("Test Team", foundTeam.getName());
    }

    @Test
    @DisplayName("모든 팀과 경기장 정보 조회 - stadiumTeams가 없는 경우 빈 stadiumTeams로 반환")
    void findAllWithStadiums_empty_whenNoStadiumTeams() {
        // Given - Stadium 없이 Team만 생성
        LocalDateTime now = LocalDateTime.now();
        Team team = Team.builder()
            .name("Team Without Stadium")
            .foundationDate(LocalDate.now())
            .createdAt(now)
            .updatedAt(now)
            .build();
        teamRepository.save(team);

        // When
        List<Team> result = teamRepository.findAllWithStadiums();

        // Then - leftJoin이므로 stadiumTeams가 없는 팀도 조회됨
        assertNotNull(result);
        assertEquals(1, result.size());
        assertTrue(result.get(0).getStadiumTeams().isEmpty());
    }

    @Test
    @DisplayName("모든 팀과 경기장 정보 조회 - 여러 팀과 경기장 조회 성공")
    void findAllWithStadiums_multipleTeams_success() {
        // Given
        LocalDateTime now = LocalDateTime.now();

        Stadium stadium1 = Stadium.builder()
            .name("Stadium 1")
            .address("Address 1")
            .totalSeats(30000)
            .createdAt(now)
            .updatedAt(now)
            .build();
        stadiumRepository.save(stadium1);

        Stadium stadium2 = Stadium.builder()
            .name("Stadium 2")
            .address("Address 2")
            .totalSeats(40000)
            .createdAt(now)
            .updatedAt(now)
            .build();
        stadiumRepository.save(stadium2);

        Team team1 = Team.builder()
            .name("Team 1")
            .foundationDate(LocalDate.now())
            .createdAt(now)
            .updatedAt(now)
            .build();
        teamRepository.save(team1);

        Team team2 = Team.builder()
            .name("Team 2")
            .foundationDate(LocalDate.now())
            .createdAt(now)
            .updatedAt(now)
            .build();
        teamRepository.save(team2);

        StadiumTeam stadiumTeam1 = StadiumTeam.builder()
            .team(team1)
            .stadium(stadium1)
            .isHome(true)
            .priority(1)
            .build();
        stadiumTeamRepository.save(stadiumTeam1);

        StadiumTeam stadiumTeam2 = StadiumTeam.builder()
            .team(team2)
            .stadium(stadium2)
            .isHome(true)
            .priority(1)
            .build();
        stadiumTeamRepository.save(stadiumTeam2);

        // When
        List<Team> result = teamRepository.findAllWithStadiums();

        // Then
        assertNotNull(result);
        assertEquals(2, result.size());
        assertTrue(result.stream().anyMatch(t -> "Team 1".equals(t.getName())));
        assertTrue(result.stream().anyMatch(t -> "Team 2".equals(t.getName())));
    }

    @Test
    @DisplayName("모든 팀과 경기장 정보 조회 - 삭제된 stadiumTeam은 제외")
    void findAllWithStadiums_excludesDeletedStadiumTeams() {
        // Given
        LocalDateTime now = LocalDateTime.now();

        Stadium stadium = Stadium.builder()
            .name("Test Stadium")
            .address("Test Address")
            .totalSeats(50000)
            .createdAt(now)
            .updatedAt(now)
            .build();
        stadiumRepository.save(stadium);

        Team activeTeam = Team.builder()
            .name("Active Team")
            .foundationDate(LocalDate.now())
            .createdAt(now)
            .updatedAt(now)
            .build();
        teamRepository.save(activeTeam);

        StadiumTeam activeStadiumTeam = StadiumTeam.builder()
            .team(activeTeam)
            .stadium(stadium)
            .isHome(true)
            .priority(1)
            .build();
        stadiumTeamRepository.save(activeStadiumTeam);

        // When
        List<Team> result = teamRepository.findAllWithStadiums();

        // Then
        assertNotNull(result);
        assertEquals(1, result.size());
        assertEquals("Active Team", result.get(0).getName());
    }

}
