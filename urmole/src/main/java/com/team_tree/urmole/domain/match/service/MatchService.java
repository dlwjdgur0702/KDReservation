package com.team_tree.urmole.domain.match.service;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import com.team_tree.urmole.domain.match.exception.MatchIdNotFoundException;
import com.team_tree.urmole.domain.match.exception.MatchNotFoundException;
import com.team_tree.urmole.domain.match.model.Match;
import com.team_tree.urmole.domain.match.repository.MatchRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class MatchService {
    private final MatchRepository matchRepository;

    public Page<Match> findAll(Integer page, Integer size) {
        Pageable pageable = PageRequest.of(page, size);
        return matchRepository.findAll(pageable);
    }

    public Match findById(Long id) throws MatchIdNotFoundException, MatchNotFoundException {
        if (id == null) { throw MatchIdNotFoundException.debug(); }
        Match result = matchRepository.findById(id).orElseThrow(() -> MatchNotFoundException.noIdInRepository());
        return result;
    }

    public void a() {
        
    }
}
