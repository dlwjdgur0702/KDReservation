package com.team_tree.urmole.domain.match.service;

import java.util.List;

import org.modelmapper.ModelMapper;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.team_tree.urmole.domain.match.exception.MatchIdNotFoundException;
import com.team_tree.urmole.domain.match.exception.MatchMapperException;
import com.team_tree.urmole.domain.match.exception.MatchNotFoundException;
import com.team_tree.urmole.domain.match.model.Match;
import com.team_tree.urmole.domain.match.repository.MatchRepository;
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

    public PageResponseDTO<MatchRespDTO> findAll(PageRequestDTO dto) {
        Pageable pageable = PageRequest.of(dto.getPage(), dto.getSize());
        Page<Match> result = matchRepository.findAll(pageable);
        List<MatchRespDTO> dtoList = result
            .map(data -> modelMapper.map(data, MatchRespDTO.class))
            .toList();
        
        return new PageResponseDTO<MatchRespDTO>(dtoList, dto, result.getNumberOfElements());
                        
    }

    public MatchRespDTO findById(Long id) {
        if (id == null) { throw MatchIdNotFoundException.debug(); }
        Match result = matchRepository.findById(id).orElseThrow(() -> MatchNotFoundException.noIdInRepository());
        return modelMapper.map(result, MatchRespDTO.class);
    }

    @Transactional
    public MatchRespDTO create(MatchCreateDTO dto) {
        Match match = modelMapper.map(dto, Match.class);

        if (match == null) { throw MatchMapperException.debug(); }

        Match savedMatch = matchRepository.save(match);

        return modelMapper.map(savedMatch, MatchRespDTO.class);
    }

    @Transactional
    public MatchRespDTO update(Long id, MatchUpdateDTO dto) {
        if (id == null) { throw MatchIdNotFoundException.debug(); }
        Match match = matchRepository.findById(id)
                .orElseThrow(() ->
                        MatchNotFoundException.noIdInRepository());

        modelMapper.map(dto, match);

        if (match == null) { throw MatchMapperException.debug(); }

        Match updatedMatch = matchRepository.save(match);
        
        return modelMapper.map(updatedMatch, MatchRespDTO.class);
    }

    @Transactional
    public void delete(Long id) {
        if (id == null) { throw MatchIdNotFoundException.debug(); }
        Match match = matchRepository.findById(id)
                .orElseThrow(() ->
                        MatchNotFoundException.noIdInRepository());
        if (match == null) { throw MatchNotFoundException.noIdInRepository(); }
        matchRepository.delete(match);
    }
}
