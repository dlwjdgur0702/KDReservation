package com.team_tree.urmole.domain.stadium.service;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.team_tree.urmole.domain.stadium.model.StadiumTeam;
import com.team_tree.urmole.domain.stadium.model.StadiumType;
import com.team_tree.urmole.domain.stadium.service.interfaces.StadiumTeamService;
import com.team_tree.urmole.infrastructure.persistence.entity.StadiumTeamEntity;
import com.team_tree.urmole.infrastructure.persistence.repository.StadiumTeamRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class StadiumTeamServiceImpl implements StadiumTeamService {

    private final StadiumTeamRepository stadiumTeamRepository;

    @Override
    @Transactional
    public void registerStadiumToTeam(StadiumTeam stadiumTeam) {
        Long teamId = stadiumTeam.getTeam().getId();
        StadiumType requestedType = stadiumTeam.getStadiumType();

        // 1. 제1구장(PRIMARY) 중복 등록 검증
        if (requestedType == StadiumType.primary) {
            boolean hasPrimary = stadiumTeamRepository.existsByTeamIdAndStadiumType(teamId, StadiumType.primary);
            if (hasPrimary) {
                // 이미 제1구장이 있다면 예외 발생
                throw new IllegalStateException("해당 팀은 이미 제1구장이 등록되어 있습니다. 기존 구장을 변경하거나 삭제하세요.");
            }
        }

        // 2. 동일한 구장이 이미 이 팀에 등록되어 있는지 중복 체크 (선택 사항)
        stadiumTeamRepository.findByTeamIdAndStadiumId(teamId, stadiumTeam.getStadium().getId())
                .ifPresent(existing -> {
                    throw new IllegalStateException("이미 이 팀에 등록된 구장입니다.");
                });

        // 3. 엔티티 변환 및 저장
        StadiumTeamEntity entity = stadiumTeam.toEntityWithTeam();
        stadiumTeamRepository.save(entity);
    }

    /**
     * 특정 팀의 모든 등록 구장 조회 (타입 순서대로)
     */
    @Override
    @Transactional(readOnly = true)
    public List<StadiumTeam> getStadiumsByTeam(Long teamId) {
        return stadiumTeamRepository.findAllByTeamIdOrderByStadiumTypeAsc(teamId)
                .stream()
                .map(StadiumTeam::fromEntityWithStadium)
                .collect(Collectors.toList());
    }

    /**
     * 등록된 구장 정보 삭제
     */
    @Override
    @Transactional
    public void removeStadiumFromTeam(Long stadiumTeamId) {
        stadiumTeamRepository.deleteById(stadiumTeamId);
    }
    
}
