package com.team_tree.urmole.domain.match.service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.team_tree.urmole.domain.match.exception.MatchScheduleRuntimeException;
import com.team_tree.urmole.domain.match.model.Match;
import com.team_tree.urmole.domain.match.model.MatchSchedule;
import com.team_tree.urmole.domain.match.service.interfaces.MatchScheduleService;
import com.team_tree.urmole.domain.match.service.interfaces.MatchService;
import com.team_tree.urmole.global.error.exception.GlobalRuntimeException;
import com.team_tree.urmole.infrastructure.persistence.entity.MatchEntity;
import com.team_tree.urmole.infrastructure.persistence.entity.MatchScheduleEntity;
import com.team_tree.urmole.infrastructure.persistence.entity.SeatEntity;
import com.team_tree.urmole.infrastructure.persistence.repository.MatchScheduleRepository;
import com.team_tree.urmole.infrastructure.persistence.repository.ScheduleSeatRepository;
import com.team_tree.urmole.infrastructure.persistence.repository.SeatRepository;
import com.team_tree.urmole.interfaces.dto.request.match.MatchScheduleUpdateDTO;
import com.team_tree.urmole.interfaces.dto.request.match.ScheduleCreateDTO;
import com.team_tree.urmole.interfaces.dto.request.match.ScheduleSearchDTO;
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
    private final MatchService matchService;
    private final ScheduleSeatRepository scheduleSeatRepository;
    private final SeatRepository seatRepository;
    private final com.team_tree.urmole.infrastructure.persistence.repository.SeatSectionRepository seatSectionRepository;

    @Override
    @Transactional
    public Long create(ScheduleCreateDTO dto) {
        log.info(">>> 경기 일정 생성 시작: stadiumId={}", dto.getStadiumId());

        // 홈팀/어웨이팀 중복 검증
        validateTeamIds(dto.getHomeTeamId(), dto.getAwayTeamId());

        LocalDateTime now = LocalDateTime.now();

        // MatchService에 위임하여 Match 찾기 또는 생성
        Match match = matchService.findByTeamsAndStadiumOrCreate(
                dto.getHomeTeamId(),
                dto.getAwayTeamId(),
                dto.getStadiumId()
        );
        MatchEntity matchEntity = match.toEntity();

        MatchScheduleEntity saved = MatchScheduleEntity.builder()
                .title(dto.getTitle())
                .matchDate(dto.getMatchDate())
                .match(matchEntity)
                .createdAt(now)
                .updatedAt(now)
                .build();

        matchScheduleRepository.save(saved);

        // 해당 구장의 모든 구역 조회
        List<com.team_tree.urmole.infrastructure.persistence.entity.SeatSectionEntity> sections = seatSectionRepository.findByStadiumId(dto.getStadiumId());
        log.info(">>> 조회된 구역 개수: {}", sections.size());

        // 각 구역의 모든 좌석에 대해 ScheduleSeat 생성
        for (com.team_tree.urmole.infrastructure.persistence.entity.SeatSectionEntity section : sections) {
            List<SeatEntity> seats = seatRepository.findBySectionIdOrderByRowYAscColXAsc(section.getId());
            log.info(">>> 구역 ID {} 내 좌석 개수: {}", section.getId(), seats.size());
            
            List<com.team_tree.urmole.infrastructure.persistence.entity.ScheduleSeatEntity> scheduleSeats = seats.stream()
                    .map(seat -> com.team_tree.urmole.infrastructure.persistence.entity.ScheduleSeatEntity.builder()
                            .matchSchedule(saved)
                            .seat(seat)
                            .build())
                    .collect(Collectors.toList());
            scheduleSeatRepository.saveAll(scheduleSeats);
        }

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
            throw GlobalRuntimeException.ENTITY_NOT_FOUND();
        } else {
            MatchScheduleEntity entity = oms.get();
            return MatchSchedule.fromEntity(entity);
        }
    }

    @Override
    @Transactional
    public MatchSchedule update(Long id, MatchScheduleUpdateDTO dto) {
        // Step 1: MatchSchedule 조회 및 검증
        MatchScheduleEntity schedule = getOne(id);
        
        if (schedule.isDelFlag()) {
            throw GlobalRuntimeException.DEL_FLAG_ON();
        }

        // Step 2: 기본 필드 업데이트
        if (dto.getTitle() != null) {
            schedule.updateTitle(dto.getTitle());
        }
        
        if (dto.getMatchDate() != null) {
            schedule.updateMatchDate(dto.getMatchDate());
        }

        // Step 3: 팀 중복 검증 (팀 변경 시도 시)
        if (dto.getHomeTeamId() != null && dto.getAwayTeamId() != null) {
            validateTeamIds(dto.getHomeTeamId(), dto.getAwayTeamId());
        }

        // Step 4: Match 관계 변경 확인 및 처리
        if (isMatchRelationChanged(schedule.getMatch(), dto)) {
            MatchEntity newMatch = findOrCreateMatch(dto);
            schedule.updateMatch(newMatch);
        }

        // Step 5: 저장 및 반환
        matchScheduleRepository.save(schedule);
        return MatchSchedule.fromEntity(schedule);
    }

    /**
     * Match 관계 변경 여부를 확인합니다.
     *
     * @param currentMatch 현재 Match 엔티티
     * @param dto 업데이트 요청 DTO
     * @return Match 관계가 변경되었으면 true, 아니면 false
     */
    private boolean isMatchRelationChanged(MatchEntity currentMatch, MatchScheduleUpdateDTO dto) {
        // dto의 Match 관계 ID 중 하나라도 null이면 변경 없음
        if (dto.getHomeTeamId() == null && dto.getAwayTeamId() == null && dto.getStadiumId() == null) {
            return false;
        }

        // 각 필드별 변경 확인 (dto 값이 있는 경우만 비교)
        if (dto.getHomeTeamId() != null && !dto.getHomeTeamId().equals(currentMatch.getHomeTeam().getId())) {
            return true;
        }
        if (dto.getAwayTeamId() != null && !dto.getAwayTeamId().equals(currentMatch.getAwayTeam().getId())) {
            return true;
        }
        return dto.getStadiumId() != null && !dto.getStadiumId().equals(currentMatch.getStadium().getId());
    }

    /**
     * Match를 찾거나 존재하지 않으면 새로 생성합니다.
     * MatchService에 위임하여 처리합니다.
     *
     * @param dto Match 관계 정보를 포함한 DTO
     * @return 기존 Match 또는 새로 생성된 Match의 Entity
     */
    private MatchEntity findOrCreateMatch(MatchScheduleUpdateDTO dto) {
        // MatchService에 위임
        Match match = matchService.findByTeamsAndStadiumOrCreate(
                dto.getHomeTeamId(),
                dto.getAwayTeamId(),
                dto.getStadiumId()
        );
        // Match 도메인 모델을 Entity로 변환
        return match.toEntity();
    }

    @Override
    @Transactional
    public void delete(Long id) {
        MatchScheduleEntity schedule = getOne(id);
        if (schedule.isDelFlag()) {
            throw GlobalRuntimeException.DEL_FLAG_ON();
        }

        schedule.setDelFlag();
        matchScheduleRepository.save(schedule);
    }

    /**
     * 홈팀과 어웨이팀이 같은지 검증합니다.
     *
     * @param homeTeamId 홈팀 ID
     * @param awayTeamId 어웨이팀 ID
     * @throws MatchScheduleRuntimeException 홈팀과 어웨이팀이 같은 경우
     */
    private void validateTeamIds(Long homeTeamId, Long awayTeamId) {
        if (homeTeamId.equals(awayTeamId)) {
            throw MatchScheduleRuntimeException.SAME_TEAM_NOT_ALLOWED();
        }
    }

    /**
     * 에러처리 포함한 스케줄 하나를 불러옵니다.
     *
     * @param id 스케줄 ID
     * @throws GlobalRuntimeException ID가 null인 경우
     * @throws GlobalRuntimeException 엔티티를 찾을 수 없는 경우
     */
    private MatchScheduleEntity getOne(Long id) {
        if (id == null) {
            throw GlobalRuntimeException.NO_ID();
        }
        return matchScheduleRepository.findById(id)
                .orElseThrow(() -> GlobalRuntimeException.ENTITY_NOT_FOUND());
    }

    @Override
    public List<MatchSchedule> findUpcomingDays(int days) {
        // days 파라미터 검증
        if (days < 1 || days > 30) {
            throw MatchScheduleRuntimeException.INVALID_DAYS_PARAM();
        }

        LocalDateTime now = LocalDateTime.now();
        LocalDateTime endDateTime = now.plusDays(days);

        List<MatchScheduleEntity> entities = matchScheduleRepository.findByMatchDateBetween(now, endDateTime);

        return entities.stream()
                .map(MatchSchedule::fromEntity)
                .collect(Collectors.toList());
    }

    @Override
    public List<MatchSchedule> findByMonth(int year, int month) {
        // year, month 파라미터 검증
        if (year < 2020 || year > 2100) {
            throw MatchScheduleRuntimeException.INVALID_YEAR_PARAM();
        }
        if (month < 1 || month > 12) {
            throw MatchScheduleRuntimeException.INVALID_MONTH_PARAM();
        }

        List<MatchScheduleEntity> entities = matchScheduleRepository.findByMonth(year, month);

        return entities.stream()
                .map(MatchSchedule::fromEntity)
                .collect(Collectors.toList());
    }
}
