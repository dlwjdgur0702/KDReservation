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
import com.team_tree.urmole.domain.match.repository.MatchRepository;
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
    private final MatchRepository matchRepository;
    private final ModelMapper modelMapper;

    @SuppressWarnings("null")
    @Override
    @Transactional
    public MatchScheduleRespDTO create(MatchScheduleCreateDTO dto) {
        MatchRespDTO matchResp = matchService.findByTeamsAndStadiumOrCreate(dto.getHomeTeamId(), dto.getAwayTeamId(), dto.getStadiumId());
        Match match = matchRepository.findById(matchResp.getId())
            .orElseThrow(() -> MatchScheduleRuntimeException.noDataExsist());
        MatchSchedule saved = MatchSchedule.builder()
            .match(match)
            .matchDate(dto.getMatchDate())
            .build();

        MatchSchedule schedule = matchScheduleRepository.save(saved);

        return modelMapper.map(schedule, MatchScheduleRespDTO.class);
    }

    @Override
    @Transactional
    public PageResponseDTO<MatchScheduleRespDTO> search(MatchScheduleSearchDTO searchDTO,
            PageRequestDTO pageRequestDTO) {

        String sortProperty = searchDTO.getSort() == null ? "createdAt" : searchDTO.getSort();
        Sort sort = searchDTO.isDesc()
            ? Sort.by(sortProperty).descending()
            : Sort.by(sortProperty).ascending();
        Pageable pageable = PageRequest.of(pageRequestDTO.getPage() - 1, pageRequestDTO.getSize(), sort);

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
        // 매치가 이미 존재할 수도 있기 때문에 dto에 팀, 경기장의 id중 바뀌는 게 하나라도 있다면 매치 서비스를 이용해 찾습니다.
        // 매치를 찾았다면 update, 못 찾았다면 매치가 자동으로 생성되어 반환됩니다.
        if (dto.getHomeTeamId() != schedule.getMatch().getHomeTeam().getId() ||
            dto.getAwayTeamId() != schedule.getMatch().getAwayTeam().getId() ||
            dto.getStadiumId() != schedule.getMatch().getStadium().getId()) {
            MatchRespDTO matchDto = matchService.findByTeamsAndStadiumOrCreate(dto.getHomeTeamId(), dto.getAwayTeamId(), dto.getStadiumId());
            Match match = matchRepository.findById(matchDto.getId())
                .orElseThrow(() -> MatchScheduleRuntimeException.noDataExsist());
            schedule.updateMatch(match);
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
