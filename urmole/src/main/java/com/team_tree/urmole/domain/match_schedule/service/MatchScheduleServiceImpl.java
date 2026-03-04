package com.team_tree.urmole.domain.match_schedule.service;

import java.util.List;
import java.util.Optional;

import org.modelmapper.ModelMapper;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.security.access.method.P;
import org.springframework.stereotype.Service;

import com.team_tree.urmole.domain.match.model.Match;
import com.team_tree.urmole.domain.match.repository.MatchRepository;
import com.team_tree.urmole.domain.match_schedule.exception.MatchScheduleRuntimeException;
import com.team_tree.urmole.domain.match_schedule.model.MatchSchedule;
import com.team_tree.urmole.domain.match_schedule.repository.MatchScheduleRepository;
import com.team_tree.urmole.domain.stadium.repository.StadiumRepository;
import com.team_tree.urmole.domain.team.repository.TeamRepository;
import com.team_tree.urmole.interfaces.dto.request.match_schedule.MatchScheduleCreateDTO;
import com.team_tree.urmole.interfaces.dto.response.PageRequestDTO;
import com.team_tree.urmole.interfaces.dto.response.PageResponseDTO;
import com.team_tree.urmole.interfaces.dto.response.match.MatchRespDTO;
import com.team_tree.urmole.interfaces.dto.response.match_schedule.MatchScheduleRespDTO;

import lombok.RequiredArgsConstructor;


@Service
@RequiredArgsConstructor
public class MatchScheduleServiceImpl implements MatchScheduleService {
    private final MatchScheduleRepository matchScheduleRepository;
    private final MatchRepository matchRepository;
    private final TeamRepository teamRepository;
    private final StadiumRepository stadiumRepository;
    private final ModelMapper modelMapper;

    @Override
    public MatchScheduleRespDTO create(MatchScheduleCreateDTO dto) {
        // dto 값 중 팀들과 경기장 아이디가 없다면 에러처리.
        if (dto.getHomeTeamId() == null || dto.getAwayTeamId() == null || dto.getStadiumId() == null || dto == null) {
            throw MatchScheduleRuntimeException.notEnoughParameters();
        }

        Match match = matchRepository.findByHomeTimeIdAndAwayTimeIdAndStadiumId(
            dto.getHomeTeamId(),
            dto.getAwayTeamId(),
            dto.getStadiumId())
            .orElse(Match.builder()
                .awayTeam(teamRepository.findById(dto.getAwayTeamId()).orElseThrow(() -> MatchScheduleRuntimeException.notEnoughParameters()))
                .homeTeam(teamRepository.findById(dto.getHomeTeamId()).orElseThrow(() -> MatchScheduleRuntimeException.notEnoughParameters()))
                .stadium(stadiumRepository.findById(dto.getStadiumId()).orElseThrow(() -> MatchScheduleRuntimeException.notEnoughParameters()))
                .title(dto.getTitle())
                .build());
        
        MatchSchedule saved = MatchSchedule.builder()
            .match(match)
            .matchDate(dto.getMatchDate())
            .build();

        MatchSchedule schedule = matchScheduleRepository.save(saved);
        
        return MatchScheduleRespDTO.builder()
            .id(schedule.getId())
            .match(MatchRespDTO.builder()
                .id(match.getId())
                .title(match.getTitle())
                .homeTimeId(match.getHomeTeam().getId())
                .awayTimeId(match.getAwayTeam().getId())
                .stadiumId(match.getStadium().getId())
                .createdAt(match.getCreatedAt())
                .updatedAt(match.getUpdatedAt())
                .build()
            )
            .matchDate(schedule.getMatchDate())
            .createdAt(schedule.getCreatedAt())
            .updatedAt(schedule.getUpdatedAt())
            .build();
    }

    @Override
    public PageResponseDTO<MatchScheduleRespDTO> page(PageRequestDTO dto) {
        Pageable pageable = PageRequest.of(dto.getPage(), dto.getSize(), Sort.by("id").descending());
        Page<MatchSchedule> page = matchScheduleRepository.findAll(pageable);

        List<MatchScheduleRespDTO> list = page
            .getContent()
            .stream()
            .map(match -> modelMapper.map(match, MatchScheduleRespDTO.class))
            .toList();
        Long totalElements = page.getTotalElements();
        return new PageResponseDTO<>(list, dto, totalElements);
    }

    

}
