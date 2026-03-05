package com.team_tree.urmole.domain.match_schedule.service;

import java.util.List;
import java.util.stream.Collectors;

import org.modelmapper.ModelMapper;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.team_tree.urmole.domain.match.model.Match;
import com.team_tree.urmole.domain.match.service.interfaces.MatchService;
import com.team_tree.urmole.domain.match_schedule.exception.MatchScheduleRuntimeException;
import com.team_tree.urmole.domain.match_schedule.model.MatchSchedule;
import com.team_tree.urmole.domain.match_schedule.repository.MatchScheduleRepository;
import com.team_tree.urmole.interfaces.dto.request.match_schedule.MatchScheduleCreateDTO;
import com.team_tree.urmole.interfaces.dto.request.match_schedule.MatchScheduleSearchDTO;
import com.team_tree.urmole.interfaces.dto.request.match_schedule.MatchScheduleUpdateDTO;
import com.team_tree.urmole.interfaces.dto.response.PageRequestDTO;
import com.team_tree.urmole.interfaces.dto.response.PageResponseDTO;
import com.team_tree.urmole.interfaces.dto.response.match.MatchRespDTO;
import com.team_tree.urmole.interfaces.dto.response.match_schedule.MatchScheduleRespDTO;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class MatchScheduleServiceImpl implements MatchScheduleService {
    private final MatchScheduleRepository matchScheduleRepository;
    private final MatchService matchService;
    private final ModelMapper modelMapper;

    @SuppressWarnings("null")
    @Override
    @Transactional
    public MatchScheduleRespDTO create(MatchScheduleCreateDTO dto) {
        MatchRespDTO match = matchService.findByTeamsAndStadiumOrCreate(dto.getHomeTeamId(), dto.getAwayTeamId(), dto.getStadiumId());
        MatchSchedule saved = MatchSchedule.builder()
            .match(modelMapper.map(match, Match.class))
            .matchDate(dto.getMatchDate())
            .build();

        MatchSchedule schedule = matchScheduleRepository.save(saved);

        return modelMapper.map(schedule, MatchScheduleRespDTO.class);
    }

    @Override
    @Transactional
    public PageResponseDTO<MatchScheduleRespDTO> search(MatchScheduleSearchDTO searchDTO,
            PageRequestDTO pageRequestDTO) {
        Sort sort = Sort.by(searchDTO.getSort()).ascending();
        if (searchDTO.isDesc()) { sort = Sort.by(searchDTO.getSort()).descending(); }
        Pageable pageable = PageRequest.of(pageRequestDTO.getPage(), pageRequestDTO.getSize(), sort);

        Page<MatchSchedule> page = matchScheduleRepository.search(searchDTO, pageable);
        List<MatchScheduleRespDTO> result = page.getContent().stream().map(schedule ->
            modelMapper.map(schedule, MatchScheduleRespDTO.class)
        ).collect(Collectors.toList());

        return new PageResponseDTO<>(result, pageRequestDTO, page.getTotalElements());
    }

    @Override
    public MatchScheduleRespDTO findOne(Long id) {
        MatchSchedule schedule = matchScheduleRepository.findOne(id).orElseThrow();
        return modelMapper.map(schedule, MatchScheduleRespDTO.class);
    }

    @Override
    @Transactional
    public MatchScheduleRespDTO update(Long id, MatchScheduleUpdateDTO dto) {
        if (dto == null) { throw MatchScheduleRuntimeException.noDataExsist(); }
        MatchSchedule schedule = matchScheduleRepository.findOne(id).orElseThrow();
        if (schedule.isDelFlag()) { throw MatchScheduleRuntimeException.deleteFlagOn(); }
        
        if (dto.getTitle() != null) {
            schedule.updateTitle(dto.getTitle());
        }
        if (dto.getMatchDate() != null) {
            schedule.updateMatchDate(dto.getMatchDate());
        }
        if (dto.getHomeTeamId() != schedule.getMatch().getHomeTeam().getId() || 
            dto.getAwayTeamId() != schedule.getMatch().getAwayTeam().getId() || 
            dto.getStadiumId() != schedule.getMatch().getStadium().getId()) {
            MatchRespDTO matchDto = matchService.findByTeamsAndStadiumOrCreate(dto.getHomeTeamId(), dto.getAwayTeamId(), dto.getStadiumId());
            schedule.updateMatch(modelMapper.map(matchDto, Match.class));
        }

        matchScheduleRepository.save(schedule);

        return modelMapper.map(schedule, MatchScheduleRespDTO.class);
    }

    @Override
    @Transactional
    public void delete(Long id) {
        MatchSchedule schedule = matchScheduleRepository.findById(id).orElseThrow();
        if (schedule.isDelFlag()) { throw MatchScheduleRuntimeException.deleteFlagOn(); }

        schedule.deletion();
        matchScheduleRepository.save(schedule);
    }
}
