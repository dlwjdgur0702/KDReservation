package com.team_tree.urmole.domain.match;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.doNothing;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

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

import com.team_tree.urmole.domain.match.exception.MatchIdNotFoundException;
import com.team_tree.urmole.domain.match.exception.MatchNotFoundException;
import com.team_tree.urmole.domain.match.model.Match;
import com.team_tree.urmole.domain.match.repository.MatchRepository;
import com.team_tree.urmole.domain.match.service.MatchService;
import com.team_tree.urmole.interfaces.dto.request.match.MatchDTO;

@ExtendWith(MockitoExtension.class)
class MatchServiceTest {

    @Mock
    private MatchRepository matchRepository;

    @Mock
    private ModelMapper modelMapper;

    @InjectMocks
    private MatchService matchService;

    private Match match;
    private MatchDTO matchDTO;

    @BeforeEach
    void setUp() {
        match = new Match(
            1L,
            "Test Match",
            java.time.LocalDateTime.now(),
            java.time.LocalDateTime.now(),
            java.time.LocalDateTime.now(),
            null,
            null,
            null
        );

        matchDTO = MatchDTO.builder()
            .id(1L)
            .title("Test Match")
            .matchDate(java.time.LocalDateTime.now())
            .createdAt(java.time.LocalDateTime.now())
            .updatedAt(java.time.LocalDateTime.now())
            .build();
    }

    // ========================
    // findAll
    // ========================
    @Test
    void findAll_success() {
        Page<Match> page = new PageImpl<>(List.of(match));

        when(matchRepository.findAll(any(Pageable.class))).thenReturn(page);

        when(modelMapper.map(match, MatchDTO.class))
                .thenReturn(matchDTO);

        Page<MatchDTO> result =
                matchService.findAll(0, 10);

        assertEquals(1, result.getTotalElements());
        verify(matchRepository).findAll(any(Pageable.class));
    }

    // ========================
    // findById
    // ========================
    @Test
    void findById_success() {
        when(matchRepository.findById(1L))
                .thenReturn(Optional.of(match));

        when(modelMapper.map(match, MatchDTO.class))
                .thenReturn(matchDTO);

        MatchDTO result = matchService.findById(1L);

        assertEquals(1L, result.getId());
    }

    @Test
    void findById_nullId_throwException() {
        assertThrows(
                MatchIdNotFoundException.class,
                () -> matchService.findById(null)
        );
    }

    @Test
    void findById_notFound_throwException() {
        when(matchRepository.findById(1L))
                .thenReturn(Optional.empty());

        assertThrows(
                MatchNotFoundException.class,
                () -> matchService.findById(1L)
        );
    }

    // ========================
    // create
    // ========================
    @Test
    void create_success() {

        when(modelMapper.map(matchDTO, Match.class))
                .thenReturn(match);

        when(matchRepository.save(match))
                .thenReturn(match);

        when(modelMapper.map(match, MatchDTO.class))
                .thenReturn(matchDTO);

        MatchDTO result =
                matchService.create(matchDTO);

        assertEquals(1L, result.getId());

        verify(matchRepository).save(match);
    }

    // ========================
    // update
    // ========================
    @Test
    void update_success() {

        when(matchRepository.findById(1L))
                .thenReturn(Optional.of(match));

        doNothing().when(modelMapper)
                .map(matchDTO, match);

        when(matchRepository.save(match))
                .thenReturn(match);

        when(modelMapper.map(match, MatchDTO.class))
                .thenReturn(matchDTO);

        MatchDTO result =
                matchService.update(1L, matchDTO);

        assertEquals(1L, result.getId());
    }

    @Test
    void update_notFound_throwException() {

        when(matchRepository.findById(1L))
                .thenReturn(Optional.empty());

        assertThrows(
                MatchNotFoundException.class,
                () -> matchService.update(1L, matchDTO)
        );
    }

    // ========================
    // delete
    // ========================
    @Test
    void delete_success() {

        when(matchRepository.findById(1L))
                .thenReturn(Optional.of(match));

        matchService.delete(1L);

        verify(matchRepository).delete(match);
    }

    @Test
    void delete_notFound_throwException() {

        when(matchRepository.findById(1L))
                .thenReturn(Optional.empty());

        assertThrows(
                MatchNotFoundException.class,
                () -> matchService.delete(1L)
        );
    }
}
