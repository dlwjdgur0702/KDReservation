package com.team_tree.urmole.domain.match.service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import org.modelmapper.ModelMapper;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.team_tree.urmole.domain.match.exception.MatchRuntimeException;
import com.team_tree.urmole.domain.stadium.model.Stadium;
import com.team_tree.urmole.domain.stadium.repository.StadiumRepository;
import com.team_tree.urmole.domain.stadium.service.StadiumService;
import com.team_tree.urmole.domain.team.model.Team;
import com.team_tree.urmole.domain.team.repository.TeamRepository;
import com.team_tree.urmole.domain.team.service.interfaces.TeamService;
import com.team_tree.urmole.domain.match.model.Match;
import com.team_tree.urmole.domain.match.repository.MatchRepository;
import com.team_tree.urmole.domain.match.service.interfaces.MatchService;
import com.team_tree.urmole.interfaces.dto.request.match.MatchCreateDTO;
import com.team_tree.urmole.interfaces.dto.request.match.MatchUpdateDTO;
import com.team_tree.urmole.interfaces.dto.response.PageRequestDTO;
import com.team_tree.urmole.interfaces.dto.response.PageResponseDTO;
import com.team_tree.urmole.interfaces.dto.response.stadium.StadiumResponseDTO;
import com.team_tree.urmole.interfaces.dto.response.match.MatchRespDTO;
import com.team_tree.urmole.interfaces.dto.response.stadium.StadiumResponseDTO;
import com.team_tree.urmole.interfaces.dto.response.team.TeamRespDTO;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class MatchServiceImpl implements MatchService {
    private final MatchRepository matchRepository;
    private final TeamService teamService;
    private final StadiumService stadiumService;
    private final TeamRepository teamRepository;
    private final StadiumRepository stadiumRepository;
    private final ModelMapper modelMapper;

    @Override
    public PageResponseDTO<MatchRespDTO> findAll(PageRequestDTO dto) {
        Pageable pageable = PageRequest.of(dto.getPage() - 1, dto.getSize());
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
        Team homeTeam = teamRepository.findById(dto.getHomeTeamId())
                .orElseThrow(() -> MatchRuntimeException.noEntityInDatabase());
        Team awayTeam = teamRepository.findById(dto.getAwayTeamId())
                .orElseThrow(() -> MatchRuntimeException.noEntityInDatabase());
        Stadium stadium = stadiumRepository.findById(dto.getStadiumId())
                .orElseThrow(() -> MatchRuntimeException.noEntityInDatabase());
        Match match = Match.builder()
            .homeTeam(homeTeam)
            .awayTeam(awayTeam)
            .stadium(stadium)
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

    @Override
    @Transactional
    public MatchRespDTO findByTeamsAndStadiumOrCreate(Long homeTeamId, Long awayTeamId, Long stadiumId) {
        LocalDateTime now = LocalDateTime.now();
        // TODO: 에러처리
        Optional<Match> om = matchRepository.findByHomeTeamIdAndAwayTeamIdAndStadiumId(homeTeamId, awayTeamId, stadiumId);
        if (om.isPresent()) {
            return modelMapper.map(om.get(), MatchRespDTO.class);
        } else {
            Team homeTeam = teamRepository.findById(homeTeamId)
                .orElseThrow(() -> MatchRuntimeException.noEntityInDatabase());
            Team awayTeam = teamRepository.findById(awayTeamId)
                .orElseThrow(() -> MatchRuntimeException.noEntityInDatabase());
            Stadium stadium = stadiumRepository.findById(stadiumId)
                .orElseThrow(() -> MatchRuntimeException.noEntityInDatabase());
            Match saved = Match.builder()
                .homeTeam(homeTeam)
                .awayTeam(awayTeam)
                .stadium(stadium)
                .createdAt(now)
                .updatedAt(now)
                .build();
            Match match = matchRepository.save(saved);
            return modelMapper.map(match, MatchRespDTO.class);
        }
    }
}
