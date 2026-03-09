package com.team_tree.urmole.domain.match_schedule.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.lenient;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.modelmapper.ModelMapper;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;

import com.team_tree.urmole.domain.match.model.Match;
import com.team_tree.urmole.domain.match.service.interfaces.MatchService;
import com.team_tree.urmole.domain.match_schedule.exception.MatchScheduleRuntimeException;
import com.team_tree.urmole.domain.match_schedule.model.MatchSchedule;
import com.team_tree.urmole.domain.match_schedule.repository.MatchScheduleRepository;
import com.team_tree.urmole.domain.stadium.model.Stadium;
import com.team_tree.urmole.domain.team.model.Team;
import com.team_tree.urmole.interfaces.dto.request.match_schedule.MatchScheduleCreateDTO;
import com.team_tree.urmole.interfaces.dto.request.match_schedule.MatchScheduleSearchDTO;
import com.team_tree.urmole.interfaces.dto.request.match_schedule.MatchScheduleUpdateDTO;
import com.team_tree.urmole.interfaces.dto.response.PageRequestDTO;
import com.team_tree.urmole.interfaces.dto.response.PageResponseDTO;
import com.team_tree.urmole.interfaces.dto.response.match.MatchRespDTO;
import com.team_tree.urmole.interfaces.dto.response.match_schedule.MatchScheduleRespDTO;

@ExtendWith(MockitoExtension.class)
@DisplayName("MatchScheduleService 테스트")
class MatchScheduleServiceImplTests {

    @Mock
    private MatchScheduleRepository matchScheduleRepository;

    @Mock
    private MatchService matchService;

    @Mock
    private ModelMapper modelMapper;

    @InjectMocks
    private MatchScheduleServiceImpl matchScheduleService;

    private MatchSchedule matchSchedule;
    private Match match;
    private Team homeTeam;
    private Team awayTeam;
    private Stadium stadium;
    private MatchScheduleRespDTO matchScheduleRespDTO;
    private MatchRespDTO matchRespDTO;
    private MatchScheduleCreateDTO createDTO;
    private MatchScheduleUpdateDTO updateDTO;
    private MatchScheduleSearchDTO searchDTO;
    private PageRequestDTO pageRequestDTO;

    @BeforeEach
    void setUp() {
        LocalDateTime now = LocalDateTime.now();

        homeTeam = Team.builder()
            .id(1L)
            .name("삼성")
            .foundationDate(LocalDate.now())
            .createdAt(now)
            .updatedAt(now)
            .build();

        awayTeam = Team.builder()
            .id(2L)
            .name("KIA")
            .foundationDate(LocalDate.now())
            .createdAt(now)
            .updatedAt(now)
            .build();

        stadium = Stadium.builder()
            .id(1L)
            .name("대구삼성라이온즈파크")
            .address("대구")
            .totalSeats(24000)
            // .team(homeTeam)
            .createdAt(now)
            .updatedAt(now)
            .build();

        match = Match.builder()
            .id(1L)
            .homeTeam(homeTeam)
            .awayTeam(awayTeam)
            .stadium(stadium)
            .createdAt(now)
            .updatedAt(now)
            .build();

        matchSchedule = MatchSchedule.builder()
            .id(1L)
            .match(match)
            .matchDate(now.plusDays(7))
            .createdAt(now)
            .updatedAt(now)
            .delFlag(false)
            .build();

        matchRespDTO = MatchRespDTO.builder()
            .id(1L)
            .createdAt(now)
            .updatedAt(now)
            .build();

        matchScheduleRespDTO = MatchScheduleRespDTO.builder()
            .id(1L)
            .match(matchRespDTO)
            .matchDate(now.plusDays(7))
            .createdAt(now)
            .updatedAt(now)
            .build();

        createDTO = MatchScheduleCreateDTO.builder()
            .homeTeamId(1L)
            .awayTeamId(2L)
            .stadiumId(1L)
            .matchDate(now.plusDays(7))
            .build();

        updateDTO = MatchScheduleUpdateDTO.builder()
            .matchDate(now.plusDays(14))
            .title("삼성 vs KIA 수정")
            .homeTeamId(1L)
            .awayTeamId(2L)
            .stadiumId(1L)
            .build();

        searchDTO = MatchScheduleSearchDTO.builder()
            .sort("matchDate")
            .isDesc(false)
            .build();

        pageRequestDTO = new PageRequestDTO(1, 10);
    }

    // ========================
    // create
    // ========================
    @Test
    @DisplayName("create - 성공: 새로운 MatchSchedule 생성")
    void create_success() {
        when(matchService.findByTeamsAndStadiumOrCreate(1L, 2L, 1L))
            .thenReturn(matchRespDTO);
        when(modelMapper.map(matchRespDTO, Match.class))
            .thenReturn(match);
        when(matchScheduleRepository.save(any(MatchSchedule.class)))
            .thenReturn(matchSchedule);
        when(modelMapper.map(matchSchedule, MatchScheduleRespDTO.class))
            .thenReturn(matchScheduleRespDTO);

        MatchScheduleRespDTO result = matchScheduleService.create(createDTO);

        assertNotNull(result);
        assertEquals(1L, result.getId());
        verify(matchService).findByTeamsAndStadiumOrCreate(1L, 2L, 1L);
        verify(matchScheduleRepository).save(any(MatchSchedule.class));
    }

    @Test
    @DisplayName("create - 성공: 기존 Match가 없는 경우 새로 생성 후 MatchSchedule 생성")
    void create_whenMatchNotExists_createsNewMatch() {
        when(matchService.findByTeamsAndStadiumOrCreate(1L, 2L, 1L))
            .thenReturn(matchRespDTO);
        when(modelMapper.map(matchRespDTO, Match.class))
            .thenReturn(match);
        when(matchScheduleRepository.save(any(MatchSchedule.class)))
            .thenReturn(matchSchedule);
        when(modelMapper.map(matchSchedule, MatchScheduleRespDTO.class))
            .thenReturn(matchScheduleRespDTO);

        MatchScheduleRespDTO result = matchScheduleService.create(createDTO);

        assertNotNull(result);
        verify(matchService).findByTeamsAndStadiumOrCreate(1L, 2L, 1L);
    }

    // ========================
    // search
    // ========================
    @Test
    @DisplayName("search - 성공: MatchSchedule 검색 (오름차순)")
    void search_success_ascending() {
        searchDTO = MatchScheduleSearchDTO.builder()
            .sort("matchDate")
            .isDesc(false)
            .build();

        Page<MatchSchedule> page = new PageImpl<>(
            List.of(matchSchedule),
            Pageable.ofSize(10),
            1
        );

        when(matchScheduleRepository.search(any(MatchScheduleSearchDTO.class), any(Pageable.class)))
            .thenReturn(page);
        when(modelMapper.map(matchSchedule, MatchScheduleRespDTO.class))
            .thenReturn(matchScheduleRespDTO);

        PageResponseDTO<MatchScheduleRespDTO> result = matchScheduleService.search(searchDTO, pageRequestDTO);

        assertNotNull(result);
        assertEquals(1, result.getTotalCount());
        assertEquals(1, result.getDtoList().size());
        assertEquals(1, result.getCurrent());
        verify(matchScheduleRepository).search(any(MatchScheduleSearchDTO.class), any(Pageable.class));
    }

    @Test
    @DisplayName("search - 성공: MatchSchedule 검색 (내림차순)")
    void search_success_descending() {
        searchDTO = MatchScheduleSearchDTO.builder()
            .sort("matchDate")
            .isDesc(true)
            .build();

        Page<MatchSchedule> page = new PageImpl<>(
            List.of(matchSchedule),
            Pageable.ofSize(10),
            1
        );

        when(matchScheduleRepository.search(any(MatchScheduleSearchDTO.class), any(Pageable.class)))
            .thenReturn(page);
        when(modelMapper.map(matchSchedule, MatchScheduleRespDTO.class))
            .thenReturn(matchScheduleRespDTO);

        PageResponseDTO<MatchScheduleRespDTO> result = matchScheduleService.search(searchDTO, pageRequestDTO);

        assertNotNull(result);
        assertEquals(1, result.getTotalCount());
        verify(matchScheduleRepository).search(any(MatchScheduleSearchDTO.class), any(Pageable.class));
    }

    @Test
    @DisplayName("search - 성공: 검색 결과 없음")
    void search_emptyResult() {
        Page<MatchSchedule> emptyPage = new PageImpl<>(
            List.of(),
            Pageable.ofSize(10),
            0
        );

        when(matchScheduleRepository.search(any(MatchScheduleSearchDTO.class), any(Pageable.class)))
            .thenReturn(emptyPage);

        PageResponseDTO<MatchScheduleRespDTO> result = matchScheduleService.search(searchDTO, pageRequestDTO);

        assertNotNull(result);
        assertEquals(0, result.getTotalCount());
        assertEquals(0, result.getDtoList().size());
    }

    @Test
    @DisplayName("search - 성공: 키워드 검색")
    void search_withKeyword() {
        searchDTO = MatchScheduleSearchDTO.builder()
            .keyword("삼성")
            .sort("matchDate")
            .isDesc(false)
            .build();

        Page<MatchSchedule> page = new PageImpl<>(
            List.of(matchSchedule),
            Pageable.ofSize(10),
            1
        );

        when(matchScheduleRepository.search(any(MatchScheduleSearchDTO.class), any(Pageable.class)))
            .thenReturn(page);
        when(modelMapper.map(matchSchedule, MatchScheduleRespDTO.class))
            .thenReturn(matchScheduleRespDTO);

        PageResponseDTO<MatchScheduleRespDTO> result = matchScheduleService.search(searchDTO, pageRequestDTO);

        assertNotNull(result);
        assertEquals(1, result.getTotalCount());
    }

    @Test
    @DisplayName("search - 성공: 홈팀 ID로 검색")
    void search_withHomeTeamId() {
        searchDTO = MatchScheduleSearchDTO.builder()
            .homeTeamId(1L)
            .sort("matchDate")
            .isDesc(false)
            .build();

        Page<MatchSchedule> page = new PageImpl<>(
            List.of(matchSchedule),
            Pageable.ofSize(10),
            1
        );

        when(matchScheduleRepository.search(any(MatchScheduleSearchDTO.class), any(Pageable.class)))
            .thenReturn(page);
        when(modelMapper.map(matchSchedule, MatchScheduleRespDTO.class))
            .thenReturn(matchScheduleRespDTO);

        PageResponseDTO<MatchScheduleRespDTO> result = matchScheduleService.search(searchDTO, pageRequestDTO);

        assertNotNull(result);
        assertEquals(1, result.getTotalCount());
    }

    @Test
    @DisplayName("search - 성공: 페이지네이션")
    void search_withPagination() {
        pageRequestDTO = new PageRequestDTO(1, 5);

        Page<MatchSchedule> page = new PageImpl<>(
            List.of(matchSchedule),
            Pageable.ofSize(5).withPage(1),
            15
        );

        when(matchScheduleRepository.search(any(MatchScheduleSearchDTO.class), any(Pageable.class)))
            .thenReturn(page);
        when(modelMapper.map(matchSchedule, MatchScheduleRespDTO.class))
            .thenReturn(matchScheduleRespDTO);

        PageResponseDTO<MatchScheduleRespDTO> result = matchScheduleService.search(searchDTO, pageRequestDTO);

        assertNotNull(result);
        assertEquals(15, result.getTotalCount());
        assertEquals(1, result.getCurrent());
        assertEquals(5, result.getPageRequestDTO().getSize());
    }

    // ========================
    // findOne
    // ========================
    @Test
    @DisplayName("findOne - 성공: ID로 MatchSchedule 조회")
    void findOne_success() {
        when(matchScheduleRepository.findOne(1L))
            .thenReturn(Optional.of(matchSchedule));
        when(modelMapper.map(matchSchedule, MatchScheduleRespDTO.class))
            .thenReturn(matchScheduleRespDTO);

        MatchScheduleRespDTO result = matchScheduleService.findOne(1L);

        assertNotNull(result);
        assertEquals(1L, result.getId());
        verify(matchScheduleRepository).findOne(1L);
    }

    @Test
    @DisplayName("findOne - 실패: 존재하지 않는 ID로 조회 시 예외 발생")
    void findOne_notFound_throwsException() {
        when(matchScheduleRepository.findOne(999L))
            .thenReturn(Optional.empty());

        assertThrows(
            java.util.NoSuchElementException.class,
            () -> matchScheduleService.findOne(999L)
        );
    }

    // ========================
    // update
    // ========================
    @Test
    @DisplayName("update - 성공: 제목만 수정")
    void update_success_titleOnly() {
        updateDTO = MatchScheduleUpdateDTO.builder()
            .title("수정된 제목")
            .build();

        when(matchScheduleRepository.findOne(1L))
            .thenReturn(Optional.of(matchSchedule));
        // Lenient stubbing for matchService which might be called due to null comparison
        lenient().when(matchService.findByTeamsAndStadiumOrCreate(any(), any(), any()))
            .thenReturn(matchRespDTO);
        lenient().when(modelMapper.map(matchRespDTO, Match.class))
            .thenReturn(match);
        when(matchScheduleRepository.save(any(MatchSchedule.class)))
            .thenReturn(matchSchedule);
        when(modelMapper.map(matchSchedule, MatchScheduleRespDTO.class))
            .thenReturn(matchScheduleRespDTO);

        MatchScheduleRespDTO result = matchScheduleService.update(1L, updateDTO);

        assertNotNull(result);
        verify(matchScheduleRepository).save(any(MatchSchedule.class));
    }

    @Test
    @DisplayName("update - 성공: 경기일만 수정")
    void update_success_matchDateOnly() {
        updateDTO = MatchScheduleUpdateDTO.builder()
            .matchDate(LocalDateTime.now().plusDays(14))
            .build();

        when(matchScheduleRepository.findOne(1L))
            .thenReturn(Optional.of(matchSchedule));
        // Lenient stubbing for matchService which might be called due to null comparison
        lenient().when(matchService.findByTeamsAndStadiumOrCreate(any(), any(), any()))
            .thenReturn(matchRespDTO);
        lenient().when(modelMapper.map(matchRespDTO, Match.class))
            .thenReturn(match);
        when(matchScheduleRepository.save(any(MatchSchedule.class)))
            .thenReturn(matchSchedule);
        when(modelMapper.map(matchSchedule, MatchScheduleRespDTO.class))
            .thenReturn(matchScheduleRespDTO);

        MatchScheduleRespDTO result = matchScheduleService.update(1L, updateDTO);

        assertNotNull(result);
        verify(matchScheduleRepository).save(any(MatchSchedule.class));
    }

    @Test
    @DisplayName("update - 성공: 모든 필드 수정")
    void update_success_allFields() {
        when(matchScheduleRepository.findOne(1L))
            .thenReturn(Optional.of(matchSchedule));
        when(matchScheduleRepository.save(any(MatchSchedule.class)))
            .thenReturn(matchSchedule);
        when(modelMapper.map(matchSchedule, MatchScheduleRespDTO.class))
            .thenReturn(matchScheduleRespDTO);

        MatchScheduleRespDTO result = matchScheduleService.update(1L, updateDTO);

        assertNotNull(result);
        verify(matchScheduleRepository).save(any(MatchSchedule.class));
    }

    @Test
    @DisplayName("update - 성공: 팀/경기장 변경으로 인한 Match 업데이트")
    void update_success_whenTeamsOrStadiumChanged() {
        updateDTO = MatchScheduleUpdateDTO.builder()
            .homeTeamId(2L)
            .awayTeamId(1L)
            .stadiumId(1L)
            .build();

        Match newMatch = Match.builder()
            .id(2L)
            .homeTeam(awayTeam)
            .awayTeam(homeTeam)
            .stadium(stadium)
            .createdAt(LocalDateTime.now())
            .updatedAt(LocalDateTime.now())
            .build();

        when(matchScheduleRepository.findOne(1L))
            .thenReturn(Optional.of(matchSchedule));
        when(matchService.findByTeamsAndStadiumOrCreate(2L, 1L, 1L))
            .thenReturn(matchRespDTO);
        when(modelMapper.map(matchRespDTO, Match.class))
            .thenReturn(newMatch);
        when(matchScheduleRepository.save(any(MatchSchedule.class)))
            .thenReturn(matchSchedule);
        when(modelMapper.map(matchSchedule, MatchScheduleRespDTO.class))
            .thenReturn(matchScheduleRespDTO);

        MatchScheduleRespDTO result = matchScheduleService.update(1L, updateDTO);

        assertNotNull(result);
        verify(matchService).findByTeamsAndStadiumOrCreate(2L, 1L, 1L);
    }

    @Test
    @DisplayName("update - 실패: null DTO로 업데이트 시 예외 발생")
    void update_nullDto_throwsException() {
        assertThrows(
            MatchScheduleRuntimeException.class,
            () -> matchScheduleService.update(1L, null)
        );
    }

    @Test
    @DisplayName("update - 실패: 존재하지 않는 ID로 업데이트 시 예외 발생")
    void update_notFound_throwsException() {
        when(matchScheduleRepository.findOne(999L))
            .thenReturn(Optional.empty());

        assertThrows(
            java.util.NoSuchElementException.class,
            () -> matchScheduleService.update(999L, updateDTO)
        );
    }

    @Test
    @DisplayName("update - 실패: 이미 삭제된 MatchSchedule 업데이트 시 예외 발생")
    void update_deletedSchedule_throwsException() {
        MatchSchedule deletedSchedule = MatchSchedule.builder()
            .id(1L)
            .match(match)
            .matchDate(matchSchedule.getMatchDate())
            .createdAt(matchSchedule.getCreatedAt())
            .updatedAt(matchSchedule.getUpdatedAt())
            .delFlag(true)
            .build();

        when(matchScheduleRepository.findOne(1L))
            .thenReturn(Optional.of(deletedSchedule));

        assertThrows(
            MatchScheduleRuntimeException.class,
            () -> matchScheduleService.update(1L, updateDTO)
        );
    }

    // ========================
    // delete
    // ========================
    @Test
    @DisplayName("delete - 성공: soft delete")
    void delete_success() {
        when(matchScheduleRepository.findById(1L))
            .thenReturn(Optional.of(matchSchedule));
        when(matchScheduleRepository.save(any(MatchSchedule.class)))
            .thenReturn(matchSchedule);

        matchScheduleService.delete(1L);

        verify(matchScheduleRepository).save(any(MatchSchedule.class));
    }

    @Test
    @DisplayName("delete - 실패: 존재하지 않는 ID로 삭제 시 예외 발생")
    void delete_notFound_throwsException() {
        when(matchScheduleRepository.findById(999L))
            .thenReturn(Optional.empty());

        assertThrows(
            java.util.NoSuchElementException.class,
            () -> matchScheduleService.delete(999L)
        );
    }

    @Test
    @DisplayName("delete - 실패: 이미 삭제된 MatchSchedule 삭제 시도 시 예외 발생")
    void delete_alreadyDeleted_throwsException() {
        MatchSchedule deletedSchedule = MatchSchedule.builder()
            .id(1L)
            .match(match)
            .matchDate(matchSchedule.getMatchDate())
            .createdAt(matchSchedule.getCreatedAt())
            .updatedAt(matchSchedule.getUpdatedAt())
            .delFlag(true)
            .build();

        when(matchScheduleRepository.findById(1L))
            .thenReturn(Optional.of(deletedSchedule));

        assertThrows(
            MatchScheduleRuntimeException.class,
            () -> matchScheduleService.delete(1L)
        );
    }
}
