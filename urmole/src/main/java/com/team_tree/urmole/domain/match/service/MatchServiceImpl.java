package com.team_tree.urmole.domain.match.service;

import java.time.LocalDateTime;
import java.util.Optional;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.team_tree.urmole.domain.match.exception.MatchRuntimeException;
import com.team_tree.urmole.domain.match.model.Match;
import com.team_tree.urmole.domain.match.service.interfaces.MatchService;
import com.team_tree.urmole.global.error.exception.GlobalRuntimeException;
import com.team_tree.urmole.infrastructure.persistence.entity.MatchEntity;
import com.team_tree.urmole.infrastructure.persistence.entity.StadiumEntity;
import com.team_tree.urmole.infrastructure.persistence.entity.TeamEntity;
import com.team_tree.urmole.infrastructure.persistence.repository.MatchRepository;
import com.team_tree.urmole.infrastructure.persistence.repository.StadiumRepository;
import com.team_tree.urmole.infrastructure.persistence.repository.TeamRepository;
import com.team_tree.urmole.interfaces.dto.request.match.MatchCreateDTO;
import com.team_tree.urmole.interfaces.dto.request.match.MatchUpdateDTO;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class MatchServiceImpl implements MatchService {

    private final MatchRepository matchRepository;
    private final TeamRepository teamRepository;
    private final StadiumRepository stadiumRepository;

    @Override
    public Match findById(Long id) {
        MatchEntity entity = matchRepository.findById(id)
                .orElseThrow(() -> GlobalRuntimeException.ENTITY_NOT_FOUND());
        return Match.fromEntity(entity);
    }

    /**
     * 주어진 팀들과 경기장 조합으로 Match를 찾거나, 존재하지 않으면 새로 생성합니다.
     *
     * @param homeTeamId 홈 팀 ID
     * @param awayTeamId 원정 팀 ID
     * @param stadiumId 경기장 ID
     * @return 기존 Match 또는 새로 생성된 Match
     */
    @Override
    @Transactional
    public Match findByTeamsAndStadiumOrCreate(Long homeTeamId, Long awayTeamId, Long stadiumId) {
        // Step 1: 기존 Match 찾기
        Optional<MatchEntity> existingMatch = matchRepository.findByHomeTeamIdAndAwayTeamIdAndStadiumId(
                homeTeamId, awayTeamId, stadiumId);

        if (existingMatch.isPresent()) {
            return Match.fromEntity(existingMatch.get());
        }

        // Step 2: 새 Match 생성
        LocalDateTime now = LocalDateTime.now();
        TeamEntity homeTeam = teamRepository.findById(homeTeamId)
                .orElseThrow(() -> new IllegalArgumentException("HomeTeam not found with id: " + homeTeamId));
        TeamEntity awayTeam = teamRepository.findById(awayTeamId)
                .orElseThrow(() -> new IllegalArgumentException("AwayTeam not found with id: " + awayTeamId));
        StadiumEntity stadium = stadiumRepository.findById(stadiumId)
                .orElseThrow(() -> new IllegalArgumentException("Stadium not found with id: " + stadiumId));

        MatchEntity newMatch = MatchEntity.builder()
                .homeTeam(homeTeam)
                .awayTeam(awayTeam)
                .stadium(stadium)
                .createdAt(now)
                .updatedAt(now)
                .build();

        MatchEntity savedMatch = matchRepository.save(newMatch);
        return Match.fromEntity(savedMatch);
    }

    @Override
    @Transactional
    public Match update(Long id, MatchUpdateDTO dto) {
        MatchEntity existingMatch = matchRepository.findById(id)
                .orElseThrow(() -> GlobalRuntimeException.ENTITY_NOT_FOUND());

        // 불변 Entity 패턴: Builder로 새 인스턴스 생성
        LocalDateTime now = LocalDateTime.now();
        MatchEntity.MatchEntityBuilder builder = MatchEntity.builder()
                .id(existingMatch.getId())
                .createdAt(existingMatch.getCreatedAt())
                .updatedAt(now)
                .delFlag(existingMatch.isDelFlag());

        // homeTeam
        if (dto.getHomeTeamId() != null && dto.getHomeTeamId() != existingMatch.getHomeTeam().getId()) {
            TeamEntity homeTeam = teamRepository.findById(dto.getHomeTeamId())
                    .orElseThrow(() -> GlobalRuntimeException.ENTITY_NOT_FOUND());
            builder.homeTeam(homeTeam);
        } else {
            builder.homeTeam(existingMatch.getHomeTeam());
        }

        // awayTeam
        if (dto.getAwayTeamId() != null && dto.getAwayTeamId() != existingMatch.getAwayTeam().getId()) {
            TeamEntity awayTeam = teamRepository.findById(dto.getAwayTeamId())
                    .orElseThrow(() -> GlobalRuntimeException.ENTITY_NOT_FOUND());
            builder.awayTeam(awayTeam);
        } else {
            builder.awayTeam(existingMatch.getAwayTeam());
        }

        // stadium
        if (dto.getStadiumId() != null && dto.getStadiumId() != existingMatch.getStadium().getId()) {
            StadiumEntity stadium = stadiumRepository.findById(dto.getStadiumId())
                    .orElseThrow(() -> GlobalRuntimeException.ENTITY_NOT_FOUND());
            builder.stadium(stadium);
        } else {
            builder.stadium(existingMatch.getStadium());
        }

        MatchEntity updatedMatch = builder.build();

        // 같은 팀이라면 수정 불가, 에러처리 필요
        if (updatedMatch.getHomeTeam().getId().equals(updatedMatch.getAwayTeam().getId())) {
            throw MatchRuntimeException.TEAM_MUST_BE_DIFFERENT();
        }

        MatchEntity savedMatch = matchRepository.save(updatedMatch);
        return Match.fromEntity(savedMatch);
    }

    @Override
    @Transactional
    public void delete(Long id) {
        if (!matchRepository.existsById(id)) { throw GlobalRuntimeException.ENTITY_NOT_FOUND(); }
        matchRepository.deleteById(id);
    }
}
