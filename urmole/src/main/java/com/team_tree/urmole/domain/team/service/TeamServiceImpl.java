package com.team_tree.urmole.domain.team.service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import com.team_tree.urmole.application.service.image.ImageService;
import com.team_tree.urmole.domain.team.exception.TeamRuntimeException;
import com.team_tree.urmole.domain.team.model.Team;
import com.team_tree.urmole.domain.team.service.interfaces.TeamService;
import com.team_tree.urmole.global.error.code.impl.TeamErrorCode;
import com.team_tree.urmole.global.error.exception.GlobalRuntimeException;
import com.team_tree.urmole.infrastructure.persistence.entity.ImageEntity;
import com.team_tree.urmole.infrastructure.persistence.entity.StadiumEntity;
import com.team_tree.urmole.infrastructure.persistence.entity.StadiumTeamEntity;
import com.team_tree.urmole.infrastructure.persistence.entity.TeamEntity;
import com.team_tree.urmole.infrastructure.persistence.repository.StadiumRepository;
import com.team_tree.urmole.infrastructure.persistence.repository.TeamRepository;
import com.team_tree.urmole.interfaces.dto.request.team.TeamRequestDTO;
import com.team_tree.urmole.interfaces.dto.request.team.TeamStadiumAddedReqDTO;

import lombok.RequiredArgsConstructor;
import lombok.extern.log4j.Log4j2;

@Service
@RequiredArgsConstructor
@Log4j2
public class TeamServiceImpl implements TeamService {

    private final TeamRepository teamRepository;
    private final StadiumRepository stadiumRepository;
    private final ImageService imageService;

    @Override
    @Transactional
    public Team create(TeamRequestDTO dto) {
        // 만약 새로운 팀이 마이팀으로 설정되었다면 기존 마이팀 해제
        if (Boolean.TRUE.equals(dto.getMyTeam())) {
            resetPreviousMyTeam();
        }

        TeamEntity entity = TeamEntity.builder()
                .name(dto.getName())
                .foundationDate(dto.getFoundationDate())
                .myTeam(Boolean.TRUE.equals(dto.getMyTeam()))
                .createdAt(LocalDateTime.now())
                .updatedAt(LocalDateTime.now())
                .build();

        entity = teamRepository.save(entity);
        return Team.fromEntity(entity);
    }

    @Override
    public Team findById(Long id) {
        TeamEntity team = getTeam(id);
        return Team.fromEntity(team);
    }

    @Override
    @Transactional(readOnly = true)
    public Team findMyTeam() {
        TeamEntity team = teamRepository.findByMyTeamTrue().orElseThrow(() -> GlobalRuntimeException.ENTITY_NOT_FOUND());
        return Team.fromEntity(team);
    }

    @Override
    @Transactional
    public List<Team> findAll() {
        List<TeamEntity> result = teamRepository.findAllWithStadiums();
        return result.stream()
                .map(team -> Team.fromEntity(team))
                .toList();
    }

    @Override
    @Transactional
    public Team update(Long id, TeamRequestDTO dto) {
        if (id == null) {
            throw GlobalRuntimeException.NO_ID();
        }

        // 1. 실제 Team 엔티티 조회
        TeamEntity entity = getTeam(id);

        // 2. 마이팀 설정 처리 (기존 마이팀 해제 로직 포함)
        if (Boolean.TRUE.equals(dto.getMyTeam()) && !entity.isMyTeam()) {
            resetPreviousMyTeam();
            entity.setMyTeam(true);
        } else if (Boolean.FALSE.equals(dto.getMyTeam())) {
            entity.setMyTeam(false);
        }

        // 3. 기본 필드 업데이트
        if (dto.getName() != null && !dto.getName().equals(entity.getName())) {
            entity.setName(dto.getName());
        }

        if (dto.getFoundationDate() != null && !dto.getFoundationDate().equals(entity.getFoundationDate())) {
            entity.setFoundationDate(dto.getFoundationDate());
        }

        teamRepository.save(entity);
        return Team.fromEntity(entity);
    }

    private void resetPreviousMyTeam() {
        teamRepository.findByMyTeamTrue().ifPresent(previousMyTeam -> {
            previousMyTeam.setMyTeam(false);
            teamRepository.save(previousMyTeam);
        });
    }

    @Override
    @Transactional
    public Team delete(Long id) {
        Optional<TeamEntity> entity = teamRepository.deleteTeamFlag(id);
        if (!entity.isPresent()) {
            throw GlobalRuntimeException.ENTITY_NOT_FOUND();
        }
        return Team.fromEntity(entity.get());
    }

    private TeamEntity getTeam(Long id) {
        if (id == null) {
            throw GlobalRuntimeException.NO_ID();
        }

        return teamRepository.findWithStadiumsById(id)
                .orElseThrow(() -> GlobalRuntimeException.ENTITY_NOT_FOUND());
    }

    @Override
    @Transactional
    public Team addStadiums(Long teamId, Long stadiumId, TeamStadiumAddedReqDTO reqDto) {
        TeamEntity teamEntity = getTeam(teamId);

        if (reqDto == null || stadiumId == null) {
            throw new TeamRuntimeException(TeamErrorCode.NO_STADIUM_ID);
        }

        StadiumEntity stadiumEntity = stadiumRepository.findById(stadiumId).orElseThrow();

        StadiumTeamEntity stadiumTeamEntity = StadiumTeamEntity.builder()
                .team(teamEntity)
                .stadium(stadiumEntity)
                .priority(reqDto.getPriority())
                .build();

        teamEntity.addStadiumTeam(stadiumTeamEntity);

        teamRepository.save(teamEntity);

        return Team.fromEntity(teamEntity);
    }

    @Override
    @Transactional
    public Team removeStadium(Long teamId, Long stadiumTeamId) {
        TeamEntity teamEntity = getTeam(teamId);

        // stadiumTeams에서 제거
        if (teamEntity.getStadiumTeams().removeIf(st -> st.getId().equals(stadiumTeamId))) {
            teamRepository.save(teamEntity);
            return Team.fromEntity(teamEntity);
        } else {
            return Team.fromEntity(teamEntity);
        }
    }

    @Override
    @Transactional
    public Team addLogo(Long teamId, MultipartFile file) {
        TeamEntity entity = getTeam(teamId);
        ImageEntity image = imageService.save(file);
        entity.setLogo(image);
        teamRepository.save(entity);
        return Team.fromEntity(entity);
    }

    @Override
    @Transactional
    public Team updateLogo(Long teamId, MultipartFile file) {
        TeamEntity entity = getTeam(teamId);

        // 기존 로고가 있다면 파일 삭제
        if (entity.getLogo() != null) {
            imageService.delete(List.of(entity.getLogo().getStoredName()));
        }

        // 새 이미지 저장
        ImageEntity image = imageService.save(file);
        entity.setLogo(image);

        teamRepository.save(entity);
        return Team.fromEntity(entity);
    }

    @Override
    @Transactional
    public Team deleteLogo(Long teamId) {
        TeamEntity entity = getTeam(teamId);

        // 기존 로고가 있다면 파일 삭제
        if (entity.getLogo() != null) {
            imageService.delete(List.of(entity.getLogo().getStoredName()));
            entity.setLogo(null);
        }

        teamRepository.save(entity);
        return Team.fromEntity(entity);
    }
}
