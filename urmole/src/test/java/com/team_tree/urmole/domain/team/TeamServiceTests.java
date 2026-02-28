package com.team_tree.urmole.domain.team;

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
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;

import com.team_tree.urmole.domain.team.exception.TeamRuntimeException;
import com.team_tree.urmole.domain.team.model.Team;
import com.team_tree.urmole.domain.team.repository.TeamRepository;
import com.team_tree.urmole.domain.team.service.TeamServiceImpl;
import com.team_tree.urmole.interfaces.dto.request.team.TeamCreateDTO;
import com.team_tree.urmole.interfaces.dto.request.team.TeamUpdateDTO;
import com.team_tree.urmole.interfaces.dto.response.PageRequestDTO;
import com.team_tree.urmole.interfaces.dto.response.PageResponseDTO;
import com.team_tree.urmole.interfaces.dto.response.team.TeamRespDTO;

@ExtendWith(MockitoExtension.class)
class TeamServiceTests {

    @Mock
    private TeamRepository teamRepository;

    @Mock
    private ModelMapper modelMapper;

    @InjectMocks
    private TeamServiceImpl teamService;

    private Team team;
    private TeamCreateDTO teamCreateDTO;
    private TeamUpdateDTO teamUpdateDTO;
    private TeamRespDTO teamResponseDTO;

    @BeforeEach
    void setUp() {
        team = Team.builder()
            .id(1L)
            .name("Test Team")
            .foundationDate(LocalDateTime.now())
            .createAt(LocalDateTime.now())
            .updateAt(LocalDateTime.now())
            .build();

        teamCreateDTO = TeamCreateDTO.builder()
            .name("Test Team")
            .foundationDate(LocalDateTime.now())
            .build();

        teamUpdateDTO = TeamUpdateDTO.builder()
            .name("Test Team Updated")
            .build();

        teamResponseDTO = new TeamRespDTO();
        teamResponseDTO.setId(1L);
        teamResponseDTO.setName("Test Team");
        teamResponseDTO.setCreatedAt(LocalDateTime.now());
        teamResponseDTO.setUpdatedAt(LocalDateTime.now());
    }

    // ========================
    // findAll
    // ========================
    @Test
    void findAll_success() {
        Page<Team> page = new PageImpl<>(List.of(team), Pageable.ofSize(10), 1);

        when(teamRepository.findAll(any(Pageable.class))).thenReturn(page);

        when(modelMapper.map(team, TeamRespDTO.class))
                .thenReturn(teamResponseDTO);

        PageResponseDTO<TeamRespDTO> result = teamService.findAll(new PageRequestDTO(0, 10));

        assertEquals(1, result.getTotalCount());
        assertEquals(1, result.getDtoList().size());
        assertEquals(0, result.getCurrent());
        assertEquals(10, result.getPageRequestDTO().getSize());
        verify(teamRepository).findAll(any(Pageable.class));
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
