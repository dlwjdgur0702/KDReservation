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
import com.team_tree.urmole.domain.match.model.Match;
import com.team_tree.urmole.domain.match.service.interfaces.MatchService;
import com.team_tree.urmole.domain.stadium.service.StadiumService;
import com.team_tree.urmole.domain.team.service.interfaces.TeamService;
import com.team_tree.urmole.infrastructure.persistence.entity.MatchEntity;
import com.team_tree.urmole.infrastructure.persistence.entity.StadiumEntity;
import com.team_tree.urmole.infrastructure.persistence.entity.TeamEntity;
import com.team_tree.urmole.infrastructure.persistence.repository.MatchRepository;
import com.team_tree.urmole.infrastructure.persistence.repository.StadiumRepository;
import com.team_tree.urmole.infrastructure.persistence.repository.TeamRepository;
import com.team_tree.urmole.interfaces.dto.request.match.MatchCreateDTO;
import com.team_tree.urmole.interfaces.dto.request.match.MatchUpdateDTO;
import com.team_tree.urmole.interfaces.dto.response.PageRequestDTO;
import com.team_tree.urmole.interfaces.dto.response.PageResponseDTO;
import com.team_tree.urmole.interfaces.dto.response.match.MatchRespDTO;
<<<<<<< HEAD
=======
import com.team_tree.urmole.interfaces.dto.response.stadium.StadiumResponseDTO;
import com.team_tree.urmole.interfaces.dto.response.team.TeamRespDTO;
>>>>>>> ljh

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class MatchServiceImpl implements MatchService {
    private final MatchRepository matchRepository;
    private final TeamRepository teamRepository;
    private final StadiumRepository stadiumRepository;
    private final ModelMapper modelMapper;

    @Override
    public Match findById(Long id) {
        MatchEntity match = getOne(id);
        return modelMapper.map(match, Match.class);
    }

    @Override
    @Transactional
    public Match create(MatchCreateDTO dto) {
        // LocalDateTime now = LocalDateTime.now();
        // TeamEntity homeTeam = teamRepository.findById(dto.getHomeTeamId())
        //         .orElseThrow(() -> MatchRuntimeException.noEntityInDatabase());
        // TeamEntity awayTeam = teamRepository.findById(dto.getAwayTeamId())
        //         .orElseThrow(() -> MatchRuntimeException.noEntityInDatabase());
        // StadiumEntity stadium = stadiumRepository.findById(dto.getStadiumId())
        //         .orElseThrow(() -> MatchRuntimeException.noEntityInDatabase());
        // MatchEntity match = MatchEntity.builder()
        //         .homeTeam(homeTeam)
        //         .awayTeam(awayTeam)
        //         .stadium(stadium)
        //         .createdAt(now)
        //         .updatedAt(now)
        //         .build();

        // MatchEntity savedMatch = matchRepository.save(match);

        // return modelMapper.map(savedMatch, MatchRespDTO.class);
        return null;
    }

    @Override
    @Transactional
    public Match update(Long id, MatchUpdateDTO dto) {
        // MatchEntity match = getOne(id);

        // modelMapper.map(dto, match);

        // MatchEntity updatedMatch = matchRepository.save(match);

        // return modelMapper.map(updatedMatch, MatchRespDTO.class);
        return null;
    }

    @Override
    @Transactional
    public void delete(Long id) {
        // MatchEntity match = getOne(id);
        // matchRepository.delete(match);
    }

    

    @Override
    @Transactional
    public Match findByTeamsAndStadiumOrCreate(Long homeTeamId, Long awayTeamId, Long stadiumId) {
        // LocalDateTime now = LocalDateTime.now();
        // // TODO: 에러처리
        // Optional<MatchEntity> om = matchRepository.findByHomeTeamIdAndAwayTeamIdAndStadiumId(homeTeamId, awayTeamId, stadiumId);
        // if (om.isPresent()) {
        //     return modelMapper.map(om.get(), MatchRespDTO.class);
        // } else {
        //     TeamEntity homeTeam = teamRepository.findById(homeTeamId)
        //             .orElseThrow(() -> MatchRuntimeException.noEntityInDatabase());
        //     TeamEntity awayTeam = teamRepository.findById(awayTeamId)
        //             .orElseThrow(() -> MatchRuntimeException.noEntityInDatabase());
        //     StadiumEntity stadium = stadiumRepository.findById(stadiumId)
        //             .orElseThrow(() -> MatchRuntimeException.noEntityInDatabase());
        //     MatchEntity saved = MatchEntity.builder()
        //             .homeTeam(homeTeam)
        //             .awayTeam(awayTeam)
        //             .stadium(stadium)
        //             .createdAt(now)
        //             .updatedAt(now)
        //             .build();
        //     MatchEntity match = matchRepository.save(saved);
        //     return modelMapper.map(match, MatchRespDTO.class);
        // }
        return null;
    }

    private MatchEntity getOne(Long id) {
        if (id == null) {
            throw MatchRuntimeException.noId();
        }
        MatchEntity match = matchRepository.findById(id)
                .orElseThrow(() -> MatchRuntimeException.noEntityInDatabase());
        return match;
    }
}
