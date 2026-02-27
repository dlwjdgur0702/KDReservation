package com.team_tree.urmole.domain.match.service;

import org.modelmapper.ModelMapper;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import com.team_tree.urmole.domain.match.exception.MatchIdNotFoundException;
import com.team_tree.urmole.domain.match.exception.MatchMapperException;
import com.team_tree.urmole.domain.match.exception.MatchNotFoundException;
import com.team_tree.urmole.domain.match.model.Match;
import com.team_tree.urmole.domain.match.repository.MatchRepository;
import com.team_tree.urmole.interfaces.dto.request.match.MatchDTO;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class MatchService {
    private final MatchRepository matchRepository;
    private final ModelMapper modelMapper;

    public Page<MatchDTO> findAll(Integer page, Integer size) {
        Pageable pageable = PageRequest.of(page, size);
        return matchRepository.findAll(pageable).map(match -> modelMapper.map(match, MatchDTO.class));
    }

    public MatchDTO findById(Long id) {
        if (id == null) { throw MatchIdNotFoundException.debug(); }
        Match result = matchRepository.findById(id).orElseThrow(() -> MatchNotFoundException.noIdInRepository());
        return modelMapper.map(result, MatchDTO.class);
    }

    public MatchDTO create(MatchDTO dto) {
        Match match = modelMapper.map(dto, Match.class);

        if (match == null) { throw MatchMapperException.debug(); }

        Match savedMatch = matchRepository.save(match);

        return modelMapper.map(savedMatch, MatchDTO.class);
    }

    public MatchDTO update(Long id, MatchDTO dto) {
        if (id == null) { throw MatchIdNotFoundException.debug(); }
        Match match = matchRepository.findById(id)
                .orElseThrow(() ->
                        MatchNotFoundException.noIdInRepository());

        modelMapper.map(dto, match);

        if (match == null) { throw MatchMapperException.debug(); }

        Match updatedMatch = matchRepository.save(match);
        
        return modelMapper.map(updatedMatch, MatchDTO.class);
    }

    public void delete(Long id) {
        if (id == null) { throw MatchIdNotFoundException.debug(); }
        Match match = matchRepository.findById(id)
                .orElseThrow(() ->
                        MatchNotFoundException.noIdInRepository());
        if (match == null) { throw MatchNotFoundException.noIdInRepository(); }
        matchRepository.delete(match);
    }
}
