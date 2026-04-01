package com.team_tree.urmole.domain.match.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.when;

import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.List;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import com.team_tree.urmole.domain.match.exception.MatchScheduleRuntimeException;
import com.team_tree.urmole.domain.match.model.MatchSchedule;
import com.team_tree.urmole.domain.match.model.MatchScheduleStatus;
import com.team_tree.urmole.domain.match.service.interfaces.MatchService;
import com.team_tree.urmole.infrastructure.persistence.repository.MatchScheduleRepository;
import com.team_tree.urmole.infrastructure.persistence.entity.MatchEntity;
import com.team_tree.urmole.infrastructure.persistence.entity.MatchScheduleEntity;

@ExtendWith(MockitoExtension.class)
@DisplayName("MatchScheduleService 단위 테스트")
class MatchScheduleServiceTest {

    @Mock
    private MatchScheduleRepository matchScheduleRepository;

    @Mock
    private MatchService matchService;

    @InjectMocks
    private MatchScheduleServiceImpl matchScheduleService;

    @Test
    @DisplayName("findUpcomingDays - 정상 케이스 (10일간 조회)")
    void findUpcomingDays_validDays_returnsScheduleList() {
        // Given
        int days = 10;
        LocalDateTime now = LocalDateTime.now();

        // Team entities
        com.team_tree.urmole.infrastructure.persistence.entity.TeamEntity homeTeamEntity =
            com.team_tree.urmole.infrastructure.persistence.entity.TeamEntity.builder()
                .id(1L)
                .name("SSG")
                .foundationDate(java.time.LocalDate.of(2000, 1, 1))
                .createdAt(now)
                .updatedAt(now)
                .build();

        com.team_tree.urmole.infrastructure.persistence.entity.TeamEntity awayTeamEntity =
            com.team_tree.urmole.infrastructure.persistence.entity.TeamEntity.builder()
                .id(2L)
                .name("KIA")
                .foundationDate(java.time.LocalDate.of(2000, 1, 1))
                .createdAt(now)
                .updatedAt(now)
                .build();

        // Stadium entity
        com.team_tree.urmole.infrastructure.persistence.entity.StadiumEntity stadiumEntity =
            com.team_tree.urmole.infrastructure.persistence.entity.StadiumEntity.builder()
                .id(1L)
                .name("인천 SSG 랜더스필드")
                .createdAt(now)
                .updatedAt(now)
                .build();

        // Match entity
        MatchEntity matchEntity = MatchEntity.builder()
                .id(1L)
                .homeTeam(homeTeamEntity)
                .awayTeam(awayTeamEntity)
                .stadium(stadiumEntity)
                .createdAt(now)
                .updatedAt(now)
                .build();

        MatchScheduleEntity schedule1 = MatchScheduleEntity.builder()
                .id(1L)
                .matchDate(now.plusDays(1))
                .title("SSG vs KIA")
                .match(matchEntity)
                .status(MatchScheduleStatus.playBefore)
                .createdAt(now)
                .updatedAt(now)
                .build();

        MatchScheduleEntity schedule2 = MatchScheduleEntity.builder()
                .id(2L)
                .matchDate(now.plusDays(5))
                .title("LG vs Samsung")
                .match(matchEntity)
                .status(MatchScheduleStatus.playBefore)
                .createdAt(now)
                .updatedAt(now)
                .build();

        List<MatchScheduleEntity> entities = Arrays.asList(schedule1, schedule2);

        when(matchScheduleRepository.findByMatchDateBetween(
                org.mockito.ArgumentMatchers.any(LocalDateTime.class),
                org.mockito.ArgumentMatchers.any(LocalDateTime.class)
        )).thenReturn(entities);

        // When
        List<MatchSchedule> result = matchScheduleService.findUpcomingDays(days);

        // Then
        assertThat(result).hasSize(2);
        assertThat(result.get(0).getId()).isEqualTo(1L);
        assertThat(result.get(0).getTitle()).isEqualTo("SSG vs KIA");
        assertThat(result.get(1).getId()).isEqualTo(2L);
        assertThat(result.get(1).getTitle()).isEqualTo("LG vs Samsung");
    }

    @Test
    @DisplayName("findUpcomingDays - days가 0이면 예외 발생")
    void findUpcomingDays_daysZero_throwsException() {
        // Given
        int days = 0;

        // When & Then
        assertThatThrownBy(() -> matchScheduleService.findUpcomingDays(days))
                .isInstanceOf(MatchScheduleRuntimeException.class)
                .hasMessageContaining("Days parameter must be between 1 and 30");
    }

    @Test
    @DisplayName("findUpcomingDays - days가 31이면 예외 발생")
    void findUpcomingDays_days31_throwsException() {
        // Given
        int days = 31;

        // When & Then
        assertThatThrownBy(() -> matchScheduleService.findUpcomingDays(days))
                .isInstanceOf(MatchScheduleRuntimeException.class)
                .hasMessageContaining("Days parameter must be between 1 and 30");
    }

    @Test
    @DisplayName("findUpcomingDays - days가 음수면 예외 발생")
    void findUpcomingDays_daysNegative_throwsException() {
        // Given
        int days = -5;

        // When & Then
        assertThatThrownBy(() -> matchScheduleService.findUpcomingDays(days))
                .isInstanceOf(MatchScheduleRuntimeException.class)
                .hasMessageContaining("Days parameter must be between 1 and 30");
    }

    @Test
    @DisplayName("findUpcomingDays - 빈 결과 반환")
    void findUpcomingDays_noSchedules_returnsEmptyList() {
        // Given
        int days = 10;
        when(matchScheduleRepository.findByMatchDateBetween(
                org.mockito.ArgumentMatchers.any(LocalDateTime.class),
                org.mockito.ArgumentMatchers.any(LocalDateTime.class)
        )).thenReturn(Arrays.asList());

        // When
        List<MatchSchedule> result = matchScheduleService.findUpcomingDays(days);

        // Then
        assertThat(result).isEmpty();
    }

    @Test
    @DisplayName("findByMonth - 정상 케이스 (2026년 3월)")
    void findByMonth_validYearMonth_returnsScheduleList() {
        // Given
        int year = 2026;
        int month = 3;
        LocalDateTime now = LocalDateTime.now();

        // Team entities
        com.team_tree.urmole.infrastructure.persistence.entity.TeamEntity homeTeamEntity =
            com.team_tree.urmole.infrastructure.persistence.entity.TeamEntity.builder()
                .id(1L)
                .name("SSG")
                .foundationDate(java.time.LocalDate.of(2000, 1, 1))
                .createdAt(now)
                .updatedAt(now)
                .build();

        com.team_tree.urmole.infrastructure.persistence.entity.TeamEntity awayTeamEntity =
            com.team_tree.urmole.infrastructure.persistence.entity.TeamEntity.builder()
                .id(2L)
                .name("KIA")
                .foundationDate(java.time.LocalDate.of(2000, 1, 1))
                .createdAt(now)
                .updatedAt(now)
                .build();

        // Stadium entity
        com.team_tree.urmole.infrastructure.persistence.entity.StadiumEntity stadiumEntity =
            com.team_tree.urmole.infrastructure.persistence.entity.StadiumEntity.builder()
                .id(1L)
                .name("인천 SSG 랜더스필드")
                .createdAt(now)
                .updatedAt(now)
                .build();

        // Match entity
        MatchEntity matchEntity = MatchEntity.builder()
                .id(1L)
                .homeTeam(homeTeamEntity)
                .awayTeam(awayTeamEntity)
                .stadium(stadiumEntity)
                .createdAt(now)
                .updatedAt(now)
                .build();

        MatchScheduleEntity schedule1 = MatchScheduleEntity.builder()
                .id(1L)
                .matchDate(LocalDateTime.of(2026, 3, 15, 14, 30))
                .title("SSG vs KIA")
                .match(matchEntity)
                .status(MatchScheduleStatus.playBefore)
                .createdAt(now)
                .updatedAt(now)
                .build();

        MatchScheduleEntity schedule2 = MatchScheduleEntity.builder()
                .id(2L)
                .matchDate(LocalDateTime.of(2026, 3, 27, 14, 30))
                .title("LG vs Samsung")
                .match(matchEntity)
                .status(MatchScheduleStatus.playBefore)
                .createdAt(now)
                .updatedAt(now)
                .build();

        List<MatchScheduleEntity> entities = Arrays.asList(schedule1, schedule2);

        when(matchScheduleRepository.findByMonth(year, month)).thenReturn(entities);

        // When
        List<MatchSchedule> result = matchScheduleService.findByMonth(year, month);

        // Then
        assertThat(result).hasSize(2);
        assertThat(result.get(0).getId()).isEqualTo(1L);
        assertThat(result.get(1).getId()).isEqualTo(2L);
    }

    @Test
    @DisplayName("findByMonth - year가 2019면 예외 발생")
    void findByMonth_year2019_throwsException() {
        // Given
        int year = 2019;
        int month = 3;

        // When & Then
        assertThatThrownBy(() -> matchScheduleService.findByMonth(year, month))
                .isInstanceOf(MatchScheduleRuntimeException.class)
                .hasMessageContaining("Year parameter must be between 2020 and 2100");
    }

    @Test
    @DisplayName("findByMonth - year가 2101이면 예외 발생")
    void findByMonth_year2101_throwsException() {
        // Given
        int year = 2101;
        int month = 3;

        // When & Then
        assertThatThrownBy(() -> matchScheduleService.findByMonth(year, month))
                .isInstanceOf(MatchScheduleRuntimeException.class)
                .hasMessageContaining("Year parameter must be between 2020 and 2100");
    }

    @Test
    @DisplayName("findByMonth - month가 0이면 예외 발생")
    void findByMonth_month0_throwsException() {
        // Given
        int year = 2026;
        int month = 0;

        // When & Then
        assertThatThrownBy(() -> matchScheduleService.findByMonth(year, month))
                .isInstanceOf(MatchScheduleRuntimeException.class)
                .hasMessageContaining("Month parameter must be between 1 and 12");
    }

    @Test
    @DisplayName("findByMonth - month가 13이면 예외 발생")
    void findByMonth_month13_throwsException() {
        // Given
        int year = 2026;
        int month = 13;

        // When & Then
        assertThatThrownBy(() -> matchScheduleService.findByMonth(year, month))
                .isInstanceOf(MatchScheduleRuntimeException.class)
                .hasMessageContaining("Month parameter must be between 1 and 12");
    }

    @Test
    @DisplayName("findByMonth - 윤년 2월 (2024년 2월)")
    void findByMonth_leapYearFebruary_returnsScheduleList() {
        // Given
        int year = 2024;
        int month = 2;
        LocalDateTime now = LocalDateTime.now();

        // Team entities
        com.team_tree.urmole.infrastructure.persistence.entity.TeamEntity homeTeamEntity =
            com.team_tree.urmole.infrastructure.persistence.entity.TeamEntity.builder()
                .id(1L)
                .name("SSG")
                .foundationDate(java.time.LocalDate.of(2000, 1, 1))
                .createdAt(now)
                .updatedAt(now)
                .build();

        com.team_tree.urmole.infrastructure.persistence.entity.TeamEntity awayTeamEntity =
            com.team_tree.urmole.infrastructure.persistence.entity.TeamEntity.builder()
                .id(2L)
                .name("KIA")
                .foundationDate(java.time.LocalDate.of(2000, 1, 1))
                .createdAt(now)
                .updatedAt(now)
                .build();

        // Stadium entity
        com.team_tree.urmole.infrastructure.persistence.entity.StadiumEntity stadiumEntity =
            com.team_tree.urmole.infrastructure.persistence.entity.StadiumEntity.builder()
                .id(1L)
                .name("인천 SSG 랜더스필드")
                .createdAt(now)
                .updatedAt(now)
                .build();

        // Match entity
        MatchEntity matchEntity = MatchEntity.builder()
                .id(1L)
                .homeTeam(homeTeamEntity)
                .awayTeam(awayTeamEntity)
                .stadium(stadiumEntity)
                .createdAt(now)
                .updatedAt(now)
                .build();

        MatchScheduleEntity schedule = MatchScheduleEntity.builder()
                .id(1L)
                .matchDate(LocalDateTime.of(2024, 2, 29, 14, 30))
                .title("SSG vs KIA")
                .match(matchEntity)
                .status(MatchScheduleStatus.playBefore)
                .createdAt(now)
                .updatedAt(now)
                .build();

        List<MatchScheduleEntity> entities = Arrays.asList(schedule);

        when(matchScheduleRepository.findByMonth(year, month)).thenReturn(entities);

        // When
        List<MatchSchedule> result = matchScheduleService.findByMonth(year, month);

        // Then
        assertThat(result).hasSize(1);
        assertThat(result.get(0).getId()).isEqualTo(1L);
    }

    @Test
    @DisplayName("findByMonth - 빈 결과 반환")
    void findByMonth_noSchedules_returnsEmptyList() {
        // Given
        int year = 2026;
        int month = 3;

        when(matchScheduleRepository.findByMonth(year, month)).thenReturn(Arrays.asList());

        // When
        List<MatchSchedule> result = matchScheduleService.findByMonth(year, month);

        // Then
        assertThat(result).isEmpty();
    }
}
