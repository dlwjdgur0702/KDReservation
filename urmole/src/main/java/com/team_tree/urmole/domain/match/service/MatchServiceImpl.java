package com.team_tree.urmole.domain.match.service;

import java.time.LocalDateTime;
import java.util.List;

import org.modelmapper.ModelMapper;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.team_tree.urmole.domain.match.exception.MatchRuntimeException;
import com.team_tree.urmole.domain.match.model.Match;
import com.team_tree.urmole.domain.match.repository.MatchRepository;
import com.team_tree.urmole.domain.match.service.interfaces.MatchService;
import com.team_tree.urmole.interfaces.dto.request.match.MatchCreateDTO;
import com.team_tree.urmole.interfaces.dto.request.match.MatchUpdateDTO;
import com.team_tree.urmole.interfaces.dto.response.PageRequestDTO;
import com.team_tree.urmole.interfaces.dto.response.PageResponseDTO;
import com.team_tree.urmole.interfaces.dto.response.match.MatchRespDTO;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class MatchServiceImpl implements MatchService {
    private final MatchRepository matchRepository;
    private final ModelMapper modelMapper;

    @Override
    public PageResponseDTO<MatchRespDTO> findAll(PageRequestDTO dto) {
        Pageable pageable = PageRequest.of(dto.getPage(), dto.getSize());
        Page<Match> result = matchRepository.findAll(pageable);
        List<MatchRespDTO> dtoList = result
            .map(data -> modelMapper.map(data, MatchRespDTO.class))
            .toList();
        
        return new PageResponseDTO<>(dtoList, dto, result.getNumberOfElements());
                        
    }

    @Override
    public MatchRespDTO findById(Long id) {
        Match match = getOne(id);
        return modelMapper.map(match, MatchRespDTO.class);
    }

    @Override
    @Transactional
    public MatchRespDTO create(MatchCreateDTO dto) {
        LocalDateTime now = LocalDateTime.now();
        Match match = Match.builder()
            .title(dto.getTitle())
            .homeTeam(dto.getHomeTeam())
            .awayTeam(dto.getAwayTeam())
            .venue(dto.getVenue())
            .createdAt(now)
            .updatedAt(now)
            .build();

        Match savedMatch = matchRepository.save(match);

        return modelMapper.map(savedMatch, MatchRespDTO.class);
    }

    @Override
    @Transactional
    public MatchRespDTO update(Long id, MatchUpdateDTO dto) {
        Match match = getOne(id);

        modelMapper.map(dto, match);

        Match updatedMatch = matchRepository.save(match);
        
        return modelMapper.map(updatedMatch, MatchRespDTO.class);
    }

    @Override
    @Transactional
    public void delete(Long id) {
        Match match = getOne(id);
        matchRepository.delete(match);
    }

    private Match getOne(Long id) {
        if (id == null) { throw MatchRuntimeException.noId(); }
        Match match = matchRepository.findById(id)
                .orElseThrow(() ->
                        MatchRuntimeException.noEntityInDatabase());
        return match;
    }
}
