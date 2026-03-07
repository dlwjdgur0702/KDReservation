package com.team_tree.urmole.domain.team.service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import static org.mockito.ArgumentMatchers.any;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import static org.mockito.Mockito.doNothing;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import org.mockito.junit.jupiter.MockitoExtension;
import org.modelmapper.ModelMapper;

import com.team_tree.urmole.domain.stadium.model.Stadium;
import com.team_tree.urmole.domain.stadium.repository.StadiumRepository;
import com.team_tree.urmole.domain.stadium_team.model.StadiumTeam;
import com.team_tree.urmole.domain.stadium_team.repository.StadiumTeamRepository;
import com.team_tree.urmole.domain.team.exception.TeamRuntimeException;
import com.team_tree.urmole.domain.team.model.Team;
import com.team_tree.urmole.domain.team.repository.TeamRepository;
import com.team_tree.urmole.interfaces.dto.request.stadium.StadiumRequestDTO;
import com.team_tree.urmole.interfaces.dto.request.stadium_team.StadiumTeamReqDTO;
import com.team_tree.urmole.interfaces.dto.request.team.TeamCreateReqDTO;
import com.team_tree.urmole.interfaces.dto.request.team.TeamUpdateReqDTO;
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
    private ModelMapper modelMapper;

    @InjectMocks
    private TeamServiceImpl teamService;

    private Team team;
    private TeamCreateReqDTO teamCreateDTO;
    private TeamUpdateReqDTO teamUpdateDTO;
    private TeamRespDTO teamResponseDTO;
    private TeamWithStadiumRespDTO teamWithStadiumResponseDTO;


    @BeforeEach
    void setUp() {
        LocalDateTime now = LocalDateTime.now();
        LocalDate today = LocalDate.now();

        // Create Stadium
        Stadium stadium = Stadium.builder()
                .id(1L)
                .name("Test Stadium")
                .address("Test Address")
                .totalSeats(100)
                .createdAt(now)
                .updatedAt(now)
                .build();

        // Create StadiumTeam entity
        StadiumTeam stadiumTeam = StadiumTeam.builder()
                .id(1L)
                .stadium(stadium)
                .isHome(false)
                .priority(1)
                .build();

        List<StadiumTeam> stadiumTeams = List.of(stadiumTeam);

        // Create StadiumTeam
        StadiumTeamRespDTO stadiumTeamRespDTO = StadiumTeamRespDTO.builder()
                .id(1L)
                .stadium(StadiumResponseDTO.builder()
                        .id(1L)
                        .name("Test Stadium")
                        .address("Test Address")
                        .totalSeats(100)
                        .createdAt(now)
                        .updatedAt(now)
                        .build())
                .isHome(false)
                .priority(1)
                .build();

        team = Team.builder()
                .id(1L)
                .name("Test Team")
                .foundationDate(today)
                .stadiumTeams(stadiumTeams)
                .createdAt(now)
                .updatedAt(now)
                .build();

        teamCreateDTO = TeamCreateReqDTO.builder()
            .name("Test Team")
            .foundationDate(today)
            .stadiumTeams(List.of(
                StadiumTeamReqDTO.builder()
                        .priority(1)
                        .isHome(false)
                        .stadium(StadiumRequestDTO.builder()
                                .id(1L)
                                .name("Test Stadium")
                                .address("Test Address")
                                .totalSeats(100)
                                .build())
                        .build()
            ))
            .build();

        teamUpdateDTO = TeamUpdateReqDTO.builder()
            .name("Test Team Updated")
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
    void create_success() {
        Stadium stadium = Stadium.builder()
            .id(1L)
            .name("Test Stadium")
            .address("Test Address")
            .totalSeats(100)
            .createdAt(java.time.LocalDateTime.now())
            .updatedAt(java.time.LocalDateTime.now())
            .build();

        StadiumTeam stadiumTeam = StadiumTeam.builder()
                .id(1L)
                .team(team)
                .stadium(stadium)
                .isHome(false)
                .priority(1)
                .build();

        when(stadiumRepository.save(any(Stadium.class)))
                .thenReturn(stadium);

        when(teamRepository.save(any(Team.class)))
                .thenReturn(team);

        when(stadiumTeamRepository.save(any(StadiumTeam.class))).thenReturn(stadiumTeam);

        when(modelMapper.map(team, TeamWithStadiumRespDTO.class))
                .thenReturn(teamWithStadiumResponseDTO);

        TeamWithStadiumRespDTO result = teamService.createWithStadium(teamCreateDTO);

        assertEquals(1L, result.getId());

        verify(teamRepository).save(any(Team.class));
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

        when(teamRepository.findById(1L))
                .thenReturn(Optional.of(team));

        doNothing().when(modelMapper)
                .map(teamUpdateDTO, team);

        when(teamRepository.save(team))
                .thenReturn(team);

        when(modelMapper.map(team, TeamRespDTO.class))
                .thenReturn(teamResponseDTO);

        TeamRespDTO result =
                teamService.update(1L, teamUpdateDTO);

        assertEquals(1L, result.getId());
    }

    @Test
    void update_notFound_throwException() {

        when(teamRepository.findById(1L))
                .thenReturn(Optional.empty());

        assertThrows(
                TeamRuntimeException.class,
                () -> teamService.update(1L, teamUpdateDTO)
        );
    }

    // ========================
    // delete
    // ========================
    @Test
    void delete_success() {

        when(teamRepository.findById(1L))
                .thenReturn(Optional.of(team));

        teamService.delete(1L);

        verify(teamRepository).delete(team);
    }

    @Test
    void delete_notFound_throwException() {

        when(teamRepository.findById(1L))
                .thenReturn(Optional.empty());

        assertThrows(
                TeamRuntimeException.class,
                () -> teamService.delete(1L)
        );
    }
}
