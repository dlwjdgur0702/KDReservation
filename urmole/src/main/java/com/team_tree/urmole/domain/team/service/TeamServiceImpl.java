package com.team_tree.urmole.domain.team.service;

import java.time.LocalDateTime;
import java.util.List;

import org.modelmapper.ModelMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import com.team_tree.urmole.application.service.image.ImageService;
import com.team_tree.urmole.domain.common.model.Image;
import com.team_tree.urmole.domain.stadium.model.Stadium;
import com.team_tree.urmole.domain.stadium.model.StadiumTeam;
import com.team_tree.urmole.domain.team.exception.TeamRuntimeException;
import com.team_tree.urmole.domain.team.model.Team;
import com.team_tree.urmole.domain.team.service.interfaces.TeamService;
import com.team_tree.urmole.infrastructure.persistence.entity.ImageEntity;
import com.team_tree.urmole.infrastructure.persistence.entity.StadiumEntity;
import com.team_tree.urmole.infrastructure.persistence.entity.StadiumTeamEntity;
import com.team_tree.urmole.infrastructure.persistence.entity.TeamEntity;
import com.team_tree.urmole.infrastructure.persistence.repository.StadiumRepository;
import com.team_tree.urmole.infrastructure.persistence.repository.StadiumTeamRepository;
import com.team_tree.urmole.infrastructure.persistence.repository.TeamRepository;
import com.team_tree.urmole.interfaces.dto.request.team.TeamRequestDTO;
import com.team_tree.urmole.interfaces.dto.request.team.TeamStadiumAddedReqDTO;

import lombok.RequiredArgsConstructor;
import lombok.extern.log4j.Log4j2;

@Service
@RequiredArgsConstructor
@Log4j2
@Transactional(readOnly = true)
public class TeamServiceImpl implements TeamService {

    private final TeamRepository teamRepository;
    private final StadiumRepository stadiumRepository;
    private final StadiumTeamRepository stadiumTeamRepository;
    private final ModelMapper modelMapper;
    private final ImageService imageService;

    @Override
    @Transactional

    public Team create(TeamRequestDTO dto) {
        TeamEntity entity = TeamEntity.builder()
                .name(dto.getName())
                .foundationDate(dto.getFoundationDate())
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
            throw TeamRuntimeException.noId();
        }

        // 1. 실제 Team 엔티티 조회 (DTO가 아니라)
        TeamEntity entity = getTeam(id);

        Team team = Team.fromEntity(entity);

        // 2. 기본 필드 업데이트 (값이 null이 아니고 다를 때만)
        if (dto.getName() != null && !dto.getName().equals(team.getName())) {
            team.setName(dto.getName());
        }

        if (dto.getFoundationDate() != null && !dto.getFoundationDate().equals(team.getFoundationDate())) {
            team.setFoundationDate(dto.getFoundationDate());
        }

        TeamEntity result = team.toEntity();
        // TODO: 옳바른 에러 처리하세요.
        if (result == null) {
            throw TeamRuntimeException.noEntityInDatabase();
        }

        teamRepository.save(result);
        return team;
    }

    @Override
    @Transactional
    public void delete(Long id) {
        teamRepository.deleteById(id);
    }

    private TeamEntity getTeam(Long id) {
        if (id == null) {
            throw TeamRuntimeException.noId();
        }
        return teamRepository.findWithStadiumsById(id)
                .orElseThrow(() -> TeamRuntimeException.noEntityInDatabase());
    }

    @Override
    @Transactional
    public Team addStadiums(Long teamId, List<TeamStadiumAddedReqDTO> reqDto) {
        TeamEntity entity = getTeam(teamId);
        Team team = modelMapper.map(entity, Team.class);

        List<StadiumTeam> sts = reqDto.stream().map(data -> {
            StadiumEntity stadium = stadiumRepository.findById(data.getStadiumId()).orElseThrow();
            StadiumTeam st = StadiumTeam.builder()
                    .isHome(data.getIsHome())
                    .priority(data.getPriority())
                    .stadium(Stadium.fromEntity(stadium))
                    .team(Team.fromEntity(entity))
                    .build();
            return st;
        }).toList();

        team.addStadiumTeam(sts);
        // make stadiumTeams
        TeamEntity result = team.toEntity();
        // TODO: 옳바른 에러 처리하세요.
        if (result == null) {
            throw TeamRuntimeException.noEntityInDatabase();
        }

        teamRepository.save(result);
        return team;
    }

    @Override
    @Transactional
    public Team removeStadium(Long teamId, Long stadiumTeamId) {
        TeamEntity entity = getTeam(teamId);
        Team team = modelMapper.map(entity, Team.class);
        StadiumTeamEntity stadiumTeam = stadiumTeamRepository.findById(stadiumTeamId).orElseThrow();
        team.removeStadiumTeam(StadiumTeam.fromEntity(stadiumTeam));
        TeamEntity result = team.toEntity();
        teamRepository.save(result);
        return team;
    }

    @Override
    @Transactional
    public Team addLogo(Long teamId, MultipartFile file) {
        TeamEntity entity = getTeam(teamId);
        Team team = Team.fromEntity(entity);
        ImageEntity image = imageService.save(file);
        team.setLogo(Image.fromEntity(image));
        entity = team.toEntity();
        teamRepository.save(entity);
        return team;
    }

    @Override
    @Transactional
    public Team updateLogo(Long teamId, MultipartFile file) {
        TeamEntity entity = getTeam(teamId);
        Team team = Team.fromEntity(entity);

        // 기존 로고가 있다면 파일 삭제
        if (team.getLogo() != null) {
            imageService.delete(List.of(team.getLogo().getStoredName()));
        }

        // 새 이미지 저장
        ImageEntity image = imageService.save(file);
        team.setLogo(Image.fromEntity(image));

        entity = team.toEntity();
        teamRepository.save(entity);
        return team;
    }

    @Override
    @Transactional
    public Team deleteLogo(Long teamId) {
        TeamEntity entity = getTeam(teamId);
        Team team = Team.fromEntity(entity);

        // 기존 로고가 있다면 파일 삭제
        if (team.getLogo() != null) {
            imageService.delete(List.of(team.getLogo().getStoredName()));
            team.setLogo(null);
        }

        entity = team.toEntity();
        teamRepository.save(entity);
        return team;
    }
}
