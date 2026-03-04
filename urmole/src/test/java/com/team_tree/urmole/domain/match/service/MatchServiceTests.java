package com.team_tree.urmole.domain.match.service;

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
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;

import com.team_tree.urmole.domain.match.exception.MatchRuntimeException;
import com.team_tree.urmole.domain.match.model.Match;
import com.team_tree.urmole.domain.match.repository.MatchRepository;
import com.team_tree.urmole.domain.match.service.MatchServiceImpl;
import com.team_tree.urmole.interfaces.dto.request.match.MatchCreateDTO;
import com.team_tree.urmole.interfaces.dto.request.match.MatchUpdateDTO;
import com.team_tree.urmole.interfaces.dto.response.PageRequestDTO;
import com.team_tree.urmole.interfaces.dto.response.PageResponseDTO;
import com.team_tree.urmole.interfaces.dto.response.match.MatchRespDTO;

@ExtendWith(MockitoExtension.class)
class MatchServiceTests {

    @Mock
    private MatchRepository matchRepository;

    @Mock
    private ModelMapper modelMapper;

    @InjectMocks
    private MatchServiceImpl matchService;

    private Match match;
    private MatchCreateDTO matchCreateDTO;
    private MatchUpdateDTO matchUpdateDTO;
    private MatchRespDTO matchResponseDTO;

    @BeforeEach
    void setUp() {
        match = new Match(
            1L,
            "Test Match",
            java.time.LocalDateTime.now(),
            java.time.LocalDateTime.now(),
            null,
            null,
            null
        );

        matchCreateDTO = MatchCreateDTO.builder()
            .title("Test Match")
            .build();

        matchUpdateDTO = MatchUpdateDTO.builder()
            .title("Test Match")
            .build();

        matchResponseDTO = MatchRespDTO.builder()
            .id(1L)
            .title("Test Match")
            .createdAt(java.time.LocalDateTime.now())
            .updatedAt(java.time.LocalDateTime.now())
            .build();
    }

    // ========================
    // findAll
    // ========================
    @Test
    void findAll_success() {
        Page<Match> page = new PageImpl<>(List.of(match), Pageable.ofSize(10), 1);

        when(matchRepository.findAll(any(Pageable.class))).thenReturn(page);

        when(modelMapper.map(match, MatchRespDTO.class))
                .thenReturn(matchResponseDTO);

        PageResponseDTO<MatchRespDTO> result = matchService.findAll(new PageRequestDTO(0, 10));

        assertEquals(1, result.getTotalCount());
        assertEquals(1, result.getDtoList().size());
        assertEquals(0, result.getCurrent());
        assertEquals(10, result.getPageRequestDTO().getSize());
        verify(matchRepository).findAll(any(Pageable.class));
    }

    // ========================
    // findById
    // ========================
    @Test
    void findById_success() {
        when(matchRepository.findById(1L))
                .thenReturn(Optional.of(match));

        when(modelMapper.map(match, MatchRespDTO.class))
                .thenReturn(matchResponseDTO);

        MatchRespDTO result = matchService.findById(1L);

        assertEquals(1L, result.getId());
    }

    @Test
    void findById_nullId_throwException() {
        assertThrows(
                MatchRuntimeException.class,
                () -> matchService.findById(null)
        );
    }

    @Test
    void findById_notFound_throwException() {
        when(matchRepository.findById(1L))
                .thenReturn(Optional.empty());

        assertThrows(
                MatchRuntimeException.class,
                () -> matchService.findById(1L)
        );
    }

    // ========================
    // create
    // ========================
    @Test
    void create_success() {

        when(matchRepository.save(any(Match.class)))
                .thenReturn(match);

        when(modelMapper.map(match, MatchRespDTO.class))
                .thenReturn(matchResponseDTO);

        MatchRespDTO result = matchService.create(matchCreateDTO);

        assertEquals(1L, result.getId());

        verify(matchRepository).save(any(Match.class));
    }

    // ========================
    // update
    // ========================
    @Test
    void update_success() {

        when(matchRepository.findById(1L))
                .thenReturn(Optional.of(match));

        doNothing().when(modelMapper)
                .map(matchUpdateDTO, match);

        when(matchRepository.save(match))
                .thenReturn(match);

        when(modelMapper.map(match, MatchRespDTO.class))
                .thenReturn(matchResponseDTO);

        MatchRespDTO result =
                matchService.update(1L, matchUpdateDTO);

        assertEquals(1L, result.getId());
    }

    @Test
    void update_notFound_throwException() {

        when(matchRepository.findById(1L))
                .thenReturn(Optional.empty());

        assertThrows(
                MatchRuntimeException.class,
                () -> matchService.update(1L, matchUpdateDTO)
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
                MatchRuntimeException.class,
                () -> matchService.delete(1L)
        );
    }

    // ========================
    // search
    // ========================
    @Test
    void search_success_withAllFilters() {
        java.time.LocalDateTime startDate = java.time.LocalDateTime.of(2024, 1, 1, 0, 0);
        java.time.LocalDateTime endDate = java.time.LocalDateTime.of(2024, 12, 31, 23, 59);

        var searchDTO = com.team_tree.urmole.interfaces.dto.request.match.MatchSearchRequestDTO.builder()
            .keyword("한화")
            .createdAfter(startDate)
            .createdBefore(endDate)
            .build();

        Page<Match> page = new PageImpl<>(List.of(match), Pageable.ofSize(10), 1);

        when(matchRepository.searchWithFilters(any(Specification.class), any(Pageable.class)))
            .thenReturn(page);
        when(modelMapper.map(match, MatchRespDTO.class))
            .thenReturn(matchResponseDTO);

        PageResponseDTO<MatchRespDTO> result = matchService.search(searchDTO, new PageRequestDTO(1, 10));

        assertEquals(1, result.getTotalCount());
        verify(matchRepository).searchWithFilters(any(Specification.class), any(Pageable.class));
    }

    @Test
    void search_invalidDateRange_throwsException() {
        java.time.LocalDateTime startDate = java.time.LocalDateTime.of(2024, 12, 31, 23, 59);
        java.time.LocalDateTime endDate = java.time.LocalDateTime.of(2024, 1, 1, 0, 0);

        var searchDTO = com.team_tree.urmole.interfaces.dto.request.match.MatchSearchRequestDTO.builder()
            .createdAfter(startDate)
            .createdBefore(endDate)
            .build();

        assertThrows(
            MatchRuntimeException.class,
            () -> matchService.search(searchDTO, new PageRequestDTO(1, 10))
        );
    }
}
