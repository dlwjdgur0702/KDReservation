package com.team_tree.urmole.domain.team.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.doNothing;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.modelmapper.ModelMapper;

import com.team_tree.urmole.domain.team.exception.TeamRuntimeException;
import com.team_tree.urmole.domain.team.model.Team;
import com.team_tree.urmole.domain.team.repository.TeamRepository;
import com.team_tree.urmole.interfaces.dto.request.stadium.StadiumRequestDTO;
import com.team_tree.urmole.interfaces.dto.request.team.TeamCreateReqDTO;
import com.team_tree.urmole.interfaces.dto.request.team.TeamUpdateReqDTO;
import com.team_tree.urmole.interfaces.dto.response.stadium_team.StadiumTeamRespDTO;
import com.team_tree.urmole.interfaces.dto.response.team.TeamRespDTO;
import com.team_tree.urmole.interfaces.dto.response.team.TeamWithStadiumRespDTO;

@ExtendWith(MockitoExtension.class)
class TeamServiceTests {

    @Mock
    private TeamRepository teamRepository;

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

        team = Team.builder()
            .id(1L)
            .name("Test Team")
            .foundationDate(now)
            .createdAt(now)
            .updatedAt(now)
            .build();

        teamCreateDTO = TeamCreateReqDTO.builder()
            .name("Test Team")
            .foundationDate(now)
            .stadium(StadiumRequestDTO.builder()
                .name("Test Stadium")
                .address("Test Address")
                .totalSeats(100)
                .build())
            .isHome(false)
            .priority(1)
            .build();

        teamUpdateDTO = TeamUpdateReqDTO.builder()
            .name("Test Team Updated")
            .build();

        teamResponseDTO = TeamRespDTO.builder()
                .id(1L)
                .name("Test Team")
                .foundationDate(now)
                .createdAt(now)
                .updatedAt(now)
                .build();

        // Create StadiumTeamRespDTO directly without modelMapper
        StadiumTeamRespDTO stadiumTeamRespDTO = StadiumTeamRespDTO.builder()
                .id(1L)
                .stadium(null) // Will be mocked in tests
                .team(null)   // Will be mocked in tests
                .isHome(false)
                .priority(1)
                .build();

        teamWithStadiumResponseDTO = TeamWithStadiumRespDTO.builder()
                .id(1L)
                .name("Test Team")
                .foundationDate(now)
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

        when(modelMapper.map(team, TeamWithStadiumRespDTO.class))
                .thenReturn(teamWithStadiumResponseDTO);

        List<TeamWithStadiumRespDTO> result = teamService.findAll();

        assertEquals(1, result.size());
        assertEquals("Test Team", result.get(0).getName());
        assertEquals(1, result.get(0).getStadiumTeams().size());
        verify(teamRepository).findAllWithStadiums();
        verify(modelMapper).map(team, TeamWithStadiumRespDTO.class);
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

        when(teamRepository.save(any(Team.class)))
                .thenReturn(team);

        when(modelMapper.map(team, TeamRespDTO.class))
                .thenReturn(teamResponseDTO);

        TeamRespDTO result = teamService.create(teamCreateDTO);

        assertEquals(1L, result.getId());

        verify(teamRepository).save(any(Team.class));
    }

    // ========================
    // findWithStadiumById
    // ========================
    @Test
    void findWithStadiumById_success() {
        when(teamRepository.findWithStadiumById(1L))
                .thenReturn(Optional.of(team));

        when(modelMapper.map(team, TeamWithStadiumRespDTO.class))
                .thenReturn(teamWithStadiumResponseDTO);

        TeamWithStadiumRespDTO result = teamService.findWithStadiumById(1L);

        assertEquals(1L, result.getId());
        assertEquals("Test Team", result.getName());
        assertEquals(1, result.getStadiumTeams().size());
        verify(teamRepository).findWithStadiumById(1L);
        verify(modelMapper).map(team, TeamWithStadiumRespDTO.class);
    }

    @Test
    void findWithStadiumById_notFound_throwException() {
        when(teamRepository.findWithStadiumById(1L))
                .thenReturn(Optional.empty());

        assertThrows(
                TeamRuntimeException.class,
                () -> teamService.findWithStadiumById(1L)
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
