package com.team_tree.urmole.domain.match.service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

import org.modelmapper.ModelMapper;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.team_tree.urmole.domain.match.exception.MatchScheduleRuntimeException;
import com.team_tree.urmole.domain.match.model.MatchSchedule;
import com.team_tree.urmole.domain.match.model.MatchScheduleStatus;
import com.team_tree.urmole.domain.match.service.interfaces.MatchScheduleService;
import com.team_tree.urmole.domain.match.service.interfaces.MatchService;
import com.team_tree.urmole.infrastructure.persistence.entity.MatchEntity;
import com.team_tree.urmole.infrastructure.persistence.entity.MatchScheduleEntity;
import com.team_tree.urmole.infrastructure.persistence.entity.StadiumEntity;
import com.team_tree.urmole.infrastructure.persistence.entity.TeamEntity;
import com.team_tree.urmole.infrastructure.persistence.repository.MatchRepository;
import com.team_tree.urmole.infrastructure.persistence.repository.MatchScheduleRepository;
import com.team_tree.urmole.infrastructure.persistence.repository.StadiumRepository;
import com.team_tree.urmole.infrastructure.persistence.repository.TeamRepository;
import com.team_tree.urmole.interfaces.dto.request.match_schedule.ScheduleCreateDTO;
import com.team_tree.urmole.interfaces.dto.request.match_schedule.ScheduleSearchDTO;
import com.team_tree.urmole.interfaces.dto.request.match_schedule.MatchScheduleUpdateDTO;
import com.team_tree.urmole.interfaces.dto.response.PageRequestDTO;
import com.team_tree.urmole.interfaces.dto.response.PageResponseDTO;

import lombok.RequiredArgsConstructor;
import lombok.extern.log4j.Log4j2;

@Log4j2
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class MatchScheduleServiceImpl implements MatchScheduleService {
    private final MatchScheduleRepository matchScheduleRepository;
    private final MatchRepository matchRepository;
    private final TeamRepository teamRepository;
    private final StadiumRepository stadiumRepository;

    private final ModelMapper modelMapper;

    @Override
    @Transactional
    public Long create(ScheduleCreateDTO dto) {
        // title, matchDate, homeTeamId, awayTeamId, stadiumId, status
        LocalDateTime now = LocalDateTime.now();

        Optional<MatchEntity> om = matchRepository.findByHomeTeamIdAndAwayTeamIdAndStadiumId(dto.getHomeTeamId(), dto.getAwayTeamId(), dto.getStadiumId());
        MatchEntity match;

        if (!om.isPresent()) {
            TeamEntity homeTeam = teamRepository.findById(dto.getHomeTeamId()).orElseThrow();
            TeamEntity awayTeam = teamRepository.findById(dto.getAwayTeamId()).orElseThrow();
            StadiumEntity stadium = stadiumRepository.findById(dto.getStadiumId()).orElseThrow();
            match = MatchEntity.builder()
                .homeTeam(homeTeam)
                .awayTeam(awayTeam)
                .stadium(stadium)
                .createdAt(now)
                .updatedAt(now)
                .build();
            match = matchRepository.save(match);
        } else {
            match = om.get();
        }

        MatchScheduleEntity saved = MatchScheduleEntity.builder()
            .title(dto.getTitle())
            .matchDate(dto.getMatchDate())
            .match(match)
            .createdAt(now)
            .updatedAt(now)
            .build();
        
        matchScheduleRepository.save(saved);
        return saved.getId();
    }

    @Override
    @Transactional
    public PageResponseDTO<MatchSchedule> search(ScheduleSearchDTO searchDTO,
            PageRequestDTO pageRequestDTO) {
        String sortProperty = searchDTO.getSort() == null ? "createdAt" : searchDTO.getSort();

        Sort sort = searchDTO.isDesc()
            ? Sort.by(sortProperty).descending()
            : Sort.by(sortProperty).ascending();

        Pageable pageable = PageRequest.of(pageRequestDTO.getPage() - 1, pageRequestDTO.getSize(), sort);

        Page<MatchScheduleEntity> page = matchScheduleRepository.search(searchDTO, pageable);
        List<MatchSchedule> result = page
            .getContent()
            .stream()
            .map(schedule -> MatchSchedule.fromEntity(schedule))
            .collect(Collectors.toList());

        return new PageResponseDTO<>(result, pageRequestDTO, page.getTotalElements());
        
    }

    @Override
    public MatchSchedule findOne(Long id) {
        Optional<MatchScheduleEntity> oms = matchScheduleRepository.findOne(id);
        if (!oms.isPresent()) {
            log.info(oms);
            throw MatchScheduleRuntimeException.noDataExsist();
        } else {
            MatchScheduleEntity entity = oms.get();
            return MatchSchedule.fromEntity(entity);
        }
    }

    @Override
    @Transactional
    public MatchSchedule update(Long id, MatchScheduleUpdateDTO dto) {
        // if (dto == null) { throw MatchScheduleRuntimeException.noDataExsist(); }
        // MatchScheduleEntity schedule =
        // matchScheduleRepository.findOne(id).orElseThrow();
        // if (schedule.isDelFlag()) { throw
        // MatchScheduleRuntimeException.deleteFlagOn(); }

        // if (dto.getTitle() != null) {
        // schedule.updateTitle(dto.getTitle());
        // }
        // if (dto.getMatchDate() != null) {
        // schedule.updateMatchDate(dto.getMatchDate());
        // }
        // // 매치가 이미 존재할 수도 있기 때문에 dto에 팀, 경기장의 id중 바뀌는 게 하나라도 있다면 매치 서비스를 이용해 찾습니다.
        // // 매치를 찾았다면 update, 못 찾았다면 매치가 자동으로 생성되어 반환됩니다.
        // if (dto.getHomeTeamId() != schedule.getMatch().getHomeTeam().getId() ||
        // dto.getAwayTeamId() != schedule.getMatch().getAwayTeam().getId() ||
        // dto.getStadiumId() != schedule.getMatch().getStadium().getId()) {
        // MatchRespDTO matchDto =
        // matchService.findByTeamsAndStadiumOrCreate(dto.getHomeTeamId(),
        // dto.getAwayTeamId(), dto.getStadiumId());
        // MatchEntity match = matchRepository.findById(matchDto.getId())
        // .orElseThrow(() -> MatchScheduleRuntimeException.noDataExsist());
        // schedule.updateMatch(match);
        // }

        // matchScheduleRepository.save(schedule);

        // return modelMapper.map(schedule, MatchScheduleRespDTO.class);
        return null;
    }

    @Override
    @Transactional
    public void delete(Long id) {
        MatchScheduleEntity schedule = matchScheduleRepository.findById(id).orElseThrow();
        if (schedule.isDelFlag()) {
            throw MatchScheduleRuntimeException.deleteFlagOn();
        }

        schedule.setDelFlag();
        matchScheduleRepository.save(schedule);
    }
}
