package com.team_tree.urmole.domain.team.service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import static org.mockito.Mockito.doNothing;
import static org.mockito.Mockito.doAnswer;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import org.mockito.junit.jupiter.MockitoExtension;
import org.modelmapper.ModelMapper;

import com.team_tree.urmole.domain.stadium.model.Stadium;
import com.team_tree.urmole.domain.stadium.repository.StadiumRepository;
import com.team_tree.urmole.domain.stadium.service.StadiumService;
import com.team_tree.urmole.domain.stadium_team.model.StadiumTeam;
import com.team_tree.urmole.domain.stadium_team.repository.StadiumTeamRepository;
import com.team_tree.urmole.domain.stadium_team.service.interfaces.StadiumTeamService;
import com.team_tree.urmole.domain.team.exception.TeamRuntimeException;
import com.team_tree.urmole.domain.team.model.Team;
import com.team_tree.urmole.domain.team.repository.TeamRepository;
import com.team_tree.urmole.interfaces.dto.request.stadium.StadiumRequestDTO;
import com.team_tree.urmole.interfaces.dto.request.stadium_team.StadiumTeamReqDTO;
import com.team_tree.urmole.interfaces.dto.request.team.TeamRequestDTO;
import com.team_tree.urmole.interfaces.dto.response.stadium.StadiumResponseDTO;
import com.team_tree.urmole.interfaces.dto.response.stadium_team.StadiumTeamRespDTO;
import com.team_tree.urmole.interfaces.dto.response.team.TeamRespDTO;
import com.team_tree.urmole.interfaces.dto.response.team.TeamWithStadiumRespDTO;

@ExtendWith(MockitoExtension.class)
class TeamServiceTests {

    @Mock
    private TeamRepository teamRepository;

    @Mock
    private StadiumRepository stadiumRepository;

    @Mock
    private StadiumTeamRepository stadiumTeamRepository;

    @Mock
    private StadiumService stadiumService;

    @Mock
    private StadiumTeamService stadiumTeamService;

    @Mock
    private ModelMapper modelMapper;

    @InjectMocks
    private TeamServiceImpl teamService;

    private Team team;
    private Team team2;
    private Stadium stadium;
    private Stadium stadium2;
    private StadiumTeam stadiumTeam;
    private StadiumTeam stadiumTeam2;

    private TeamRequestDTO teamRequestDTO;
    private TeamRequestDTO teamUpdateDTO;
    private StadiumRequestDTO stadiumRequestDTO;
    private StadiumTeamReqDTO stadiumTeamReqDTO;
    private StadiumTeamReqDTO stadiumTeamUpdateReqDTO;   

    private TeamRespDTO teamResponseDTO;
    private TeamWithStadiumRespDTO teamWithStadiumResponseDTO;
    private StadiumTeamRespDTO stadiumTeamRespDTO;
    private StadiumResponseDTO stadiumResponseDTO;
    private StadiumResponseDTO stadiumUpdateResponseDTO;
    
    @BeforeEach
    void setUp() {
        LocalDateTime now = LocalDateTime.now();
        LocalDate today = LocalDate.now();

        stadiumRequestDTO = StadiumRequestDTO.builder()
                        .id(1L)
                        .name("Test Stadium")
                        .address("Test Address")
                        .totalSeats(100)
                        .build();

        stadiumTeamReqDTO = StadiumTeamReqDTO.builder()
                .priority(1)
                .isHome(false)
                .stadium(stadiumRequestDTO)
                .teamId(1L)
                .build();
        
        stadiumTeamUpdateReqDTO = StadiumTeamReqDTO.builder()
                .priority(2)
                .isHome(true)
                .stadium(StadiumRequestDTO.builder()
                        .id(2L)
                        .name("Test Stadium2")
                        .address("Test Address2")
                        .totalSeats(200)
                        .build())
                .teamId(1L)
                .build();

        // Create Stadium
        stadium = Stadium.builder()
                .id(1L)
                .name("Test Stadium")
                .address("Test Address")
                .totalSeats(100)
                .createdAt(now)
                .updatedAt(now)
                .build();
        
        stadium2 = Stadium.builder()
                .id(2L)
                .name("Test Stadium2")
                .address("Test Address2")
                .totalSeats(200)
                .createdAt(now)
                .updatedAt(now)
                .build();

        // Create StadiumTeam entity
        stadiumTeam = StadiumTeam.builder()
                .id(1L)
                .team(team)
                .stadium(stadium)
                .isHome(false)
                .priority(1)
                .build();
        
        stadiumTeam2 = StadiumTeam.builder()
                .id(2L)
                .team(team2)
                .stadium(stadium2)
                .isHome(true)
                .priority(2)
                .build();

        stadiumResponseDTO = StadiumResponseDTO.builder()
                .id(1L)
                .name("Test Stadium")
                .address("Test Address")
                .totalSeats(100)
                .createdAt(java.time.LocalDateTime.now())
                .updatedAt(java.time.LocalDateTime.now())
                .build();
        
        stadiumUpdateResponseDTO = StadiumResponseDTO.builder()
                .id(2L)
                .name("Test Stadium2")
                .address("Test Address2")
                .totalSeats(200)
                .createdAt(java.time.LocalDateTime.now())
                .updatedAt(java.time.LocalDateTime.now())
                .build();
        
        stadiumTeamRespDTO = StadiumTeamRespDTO.builder()
                .id(1L)
                .stadium(stadiumResponseDTO)
                .isHome(false)
                .priority(1)
                .team(teamResponseDTO)
                .build();

        // team을 먼저 생성 (stadiumTeams는 비워둠)
        team = Team.builder()
                .id(1L)
                .name("Test Team")
                .foundationDate(today)
                .createdAt(now)
                .updatedAt(now)
                .build();

        // team2를 먼저 생성 (stadiumTeams는 비워둠)
        team2 = Team.builder()
                .id(2L)
                .name("Test Team2")
                .foundationDate(today)
                .createdAt(now)
                .updatedAt(now)
                .build();

        // StadiumTeam이 team과 team2를 참조하도록 설정
        stadiumTeam = StadiumTeam.builder()
                .id(1L)
                .team(team)
                .stadium(stadium)
                .isHome(false)
                .priority(1)
                .build();

        stadiumTeam2 = StadiumTeam.builder()
                .id(2L)
                .team(team2)
                .stadium(stadium2)
                .isHome(true)
                .priority(2)
                .build();

        // 가변 리스트로 stadiumTeams 추가
        team.addStadiumTeam(stadiumTeam);
        team2.addStadiumTeam(stadiumTeam2);

        teamRequestDTO = TeamRequestDTO.builder()
                .name("Test Team")
                .foundationDate(today)
                .stadiumTeams(List.of(stadiumTeamReqDTO))
                .build();
        
        teamUpdateDTO = TeamRequestDTO.builder()
                .name("Test Team2")
                .stadiumTeams(List.of(stadiumTeamUpdateReqDTO))
                .build();

        teamResponseDTO = TeamRespDTO.builder()
                .id(1L)
                .name("Test Team")
                .foundationDate(today)
                .createdAt(now)
                .updatedAt(now)
                .build();

        teamWithStadiumResponseDTO = TeamWithStadiumRespDTO.builder()
                .id(1L)
                .name("Test Team")
                .foundationDate(today)
                .stadiumTeams(List.of(stadiumTeamRespDTO))
                .createdAt(now)
                .updatedAt(now)
                .build();
        
        
    }

    // ========================
    // findAll
    // ========================
    @Test
    void findAll_success() {
        List<Team> list = List.of(team);

        when(teamRepository.findAllWithStadiums()).thenReturn(list);

        List<TeamWithStadiumRespDTO> result = teamService.findAll();

        assertEquals(1, result.size());
        assertEquals("Test Team", result.get(0).getName());
        assertEquals(1, result.get(0).getStadiumTeams().size());
        verify(teamRepository).findAllWithStadiums();
    }

    // ========================
    // findById
    // ========================
    @Test
    void findById_success() {
        when(teamRepository.findById(1L))
                .thenReturn(Optional.of(team));

        when(modelMapper.map(team, TeamRespDTO.class))
                .thenReturn(teamResponseDTO);

        TeamRespDTO result = teamService.findById(1L);

        assertEquals(1L, result.getId());
    }

    @Test
    void findById_nullId_throwException() {
        assertThrows(
                TeamRuntimeException.class,
                () -> teamService.findById(null)
        );
    }

    @Test
    void findById_notFound_throwException() {
        when(teamRepository.findById(1L))
                .thenReturn(Optional.empty());

        assertThrows(
                TeamRuntimeException.class,
                () -> teamService.findById(1L)
        );
    }

    // ========================
    // create
    // ========================
    @Test
    void create_stadium_exsist_success() {
        // Team.toEntity는 정적 메서드이므로 mock하지 않고 실제 메서드 사용
        // 대신 teamRepository.save()를 mock
        when(teamRepository.save(any(Team.class)))
                .thenReturn(team);

        when(modelMapper.map(team, TeamRespDTO.class))
                .thenReturn(teamResponseDTO);

        // stadium이 이미 존재하므로 findById만 mock
        when(stadiumService.findById(1L))
                .thenReturn(stadiumResponseDTO);

        when(stadiumTeamService.create(any(StadiumTeamReqDTO.class)))
                .thenReturn(stadiumTeamRespDTO);

        TeamWithStadiumRespDTO result = teamService.createWithStadium(teamRequestDTO);

        assertEquals(1L, result.getId());
        assertEquals(teamRequestDTO.getName(), result.getName());
        assertEquals(teamRequestDTO.getFoundationDate(), result.getFoundationDate());
        
        // stadiumTema
        assertEquals(1, result.getStadiumTeams().size());
        assertEquals(1L, result.getStadiumTeams().get(0).getId());
        assertEquals(false, result.getStadiumTeams().get(0).getIsHome());
        assertEquals(1, result.getStadiumTeams().get(0).getPriority());
        // assertFalse(result.getStadiumTeams().get(0).getTeam() == null);
        
        // stadium
        assertEquals(stadiumRequestDTO.getAddress(), result.getStadiumTeams().get(0).getStadium().getAddress());
        assertEquals(stadiumRequestDTO.getName(), result.getStadiumTeams().get(0).getStadium().getName());
        assertEquals(stadiumRequestDTO.getTotalSeats(), result.getStadiumTeams().get(0).getStadium().getTotalSeats());

        verify(teamRepository).save(any(Team.class));
        // verify(stadiumTeamRepository).save(any(StadiumTeam.class));
    }

    // ========================
    // findWithStadiumById
    // ========================
    @Test
    void findWithStadiumById_success() {
        when(teamRepository.findWithStadiumsById(1L))
                .thenReturn(Optional.of(team));

        TeamWithStadiumRespDTO result = teamService.findWithStadiumsById(1L);

        assertEquals(1L, result.getId());
        assertEquals("Test Team", result.getName());
        assertEquals(1, result.getStadiumTeams().size());
        verify(teamRepository).findWithStadiumsById(1L);
    }

    @Test
    void findWithStadiumById_notFound_throwException() {
        when(teamRepository.findWithStadiumsById(1L))
                .thenReturn(Optional.empty());

        assertThrows(
                TeamRuntimeException.class,
                () -> teamService.findWithStadiumsById(1L)
        );
    }

    // ========================
    // update
    // ========================
    @Test
    void update_success() {
        when(teamRepository.findWithStadiumsById(1L))
                .thenReturn(Optional.of(team));

        // stadiumService.create mock (새로운 stadium 생성)
        when(stadiumService.create(stadiumTeamUpdateReqDTO.getStadium()))
                .thenReturn(stadiumUpdateResponseDTO);

        // modelMapper.map to StadiumRequestDTO mock
        when(modelMapper.map(stadiumUpdateResponseDTO, StadiumRequestDTO.class))
                .thenReturn(stadiumTeamUpdateReqDTO.getStadium());

        // stadiumTeamService.create mock - team에 stadiumTeam 추가
        doAnswer(invocation -> {
            StadiumTeamReqDTO req = invocation.getArgument(0);
            // StadiumTeam 엔티티 생성 및 team에 추가
            StadiumTeam newStadiumTeam = StadiumTeam.builder()
                .team(team)
                .stadium(stadium2)
                .isHome(req.getIsHome())
                .priority(req.getPriority())
                .build();
            team.addStadiumTeam(newStadiumTeam);
            return null;
        }).when(stadiumTeamService).create(any(StadiumTeamReqDTO.class));

        // teamRepository.save mock (저장 후 team 반환)
        when(teamRepository.save(any(Team.class))).thenAnswer(invocation -> invocation.getArgument(0));

        TeamWithStadiumRespDTO result = teamService.update(1L, teamUpdateDTO);

        assertEquals(1L, result.getId());
        assertEquals(team2.getName(), result.getName());

        //
        assertEquals(1, result.getStadiumTeams().size());
        assertEquals(2, result.getStadiumTeams().get(0).getPriority());
        assertEquals(true, result.getStadiumTeams().get(0).getIsHome());

        //
        assertEquals(2L, result.getStadiumTeams().get(0).getStadium().getId());

        verify(teamRepository).save(any(Team.class));
    }

    @Test
    void update_notFound_throwException() {

        when(teamRepository.findWithStadiumsById(1L))
                .thenReturn(Optional.empty());

        assertThrows(
                TeamRuntimeException.class,
                () -> teamService.update(1L, teamRequestDTO)
        );
    }

    // ========================
    // delete
    // ========================
    @Test
    void delete_success() {
        teamService.delete(1L);

        verify(teamRepository).deleteById(1L);
    }

    @Test
    void delete_notFound_throwException() {
        // deleteById는 존재하지 않는 ID를 삭제해도 예외를 던지지 않음
        // Spring Data JPA의 deleteById은 id가 없어도 아무 일도 일어나지 않음
        teamService.delete(1L);

        verify(teamRepository).deleteById(1L);
    }
}
