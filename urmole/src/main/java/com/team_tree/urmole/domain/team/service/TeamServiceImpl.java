package com.team_tree.urmole.domain.team.service;

import java.util.List;

import org.modelmapper.ModelMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.team_tree.urmole.domain.stadium.repository.StadiumRepository;
import com.team_tree.urmole.domain.stadium_team.service.interfaces.StadiumTeamService;
import com.team_tree.urmole.domain.team.exception.TeamRuntimeException;
import com.team_tree.urmole.domain.team.model.Team;
import com.team_tree.urmole.domain.team.repository.TeamRepository;
import com.team_tree.urmole.domain.team.service.interfaces.TeamService;
import com.team_tree.urmole.global.error.code.impl.TeamErrorCode;
import com.team_tree.urmole.interfaces.dto.request.team.TeamRequestDTO;
import com.team_tree.urmole.interfaces.dto.response.team.TeamRespDTO;
import com.team_tree.urmole.interfaces.dto.response.team.TeamWithStadiumRespDTO;

import lombok.RequiredArgsConstructor;
import lombok.extern.log4j.Log4j2;

@Service
@RequiredArgsConstructor
@Log4j2
@Transactional(readOnly = true)
public class TeamServiceImpl implements TeamService {

    private final TeamRepository teamRepository;
    private final StadiumTeamService stadiumTeamService;
    private final StadiumRepository stadiumRepository;
    private final ModelMapper modelMapper;

    @Override
    @Transactional
    public void create(TeamRequestDTO dto) {
        if (dto.getName() == null) {
            throw new TeamRuntimeException(TeamErrorCode.REQUIRED_NAME);
        }
        if (dto.getFoundationDate() == null) {
            throw new TeamRuntimeException(TeamErrorCode.REQUIRED_FOUNDATION_DATE);
        }
        Team team = modelMapper.map(dto, Team.class);
        teamRepository.save(team);
        // TeamRespDTO teamRespDTO = create(dto);

        // List<StadiumTeamRespDTO> stadiumTeams = dto
        // .getStadiumTeams()
        // .stream()
        // .map(s -> {
        // StadiumRequestDTO stadiumReq = StadiumRequestDTO.builder()
        // .address(s.getStadium().getAddress())
        // .name(s.getStadium().getName())
        // .totalSeats(s.getStadium().getTotalSeats())
        // .build();

        // StadiumResponseDTO stadiumResp = s.getStadium().getId() == null ?
        // stadiumService.create(stadiumReq) :
        // stadiumService.findById(s.getStadium().getId());

        // s.setTeamId(teamRespDTO.getId());
        // stadiumReq.setId(stadiumResp.getId());
        // s.setStadium(stadiumReq);

        // StadiumTeamRespDTO stadiumTeamResp = stadiumTeamService.create(s);
        // return stadiumTeamResp;
        // })
        // .toList();

        // TeamWithStadiumRespDTO result = TeamWithStadiumRespDTO.builder()
        // .id(teamRespDTO.getId())
        // .name(teamRespDTO.getName())
        // .foundationDate(teamRespDTO.getFoundationDate())
        // .createdAt(teamRespDTO.getCreatedAt())
        // .updatedAt(teamRespDTO.getUpdatedAt())
        // .stadiumTeams(stadiumTeams)
        // .build();

        // return result;
    }

    @Override
    public TeamRespDTO findById(Long id) {
        Team team = getTeam(id);
        return modelMapper.map(team, TeamRespDTO.class);
    }

    @Override
    @Transactional
    public TeamWithStadiumRespDTO findWithStadiumsById(Long id) {
        Team team = teamRepository.findWithStadiumsById(id)
                .orElseThrow(() -> TeamRuntimeException.noEntityInDatabase());
        return team.toDTO();
    }

    @Override
    @Transactional
    public List<TeamWithStadiumRespDTO> findAll() {
        List<Team> result = teamRepository.findAllWithStadiums();
        return result.stream()
                .map(team -> team.toDTO())
                .toList();
    }

    @Override
    public List<TeamRespDTO> findAllWithoutStadiums() {
        return teamRepository.findAll()
                .stream()
                .filter(team -> !team.isDeleted())
                .map(team -> modelMapper.map(team, TeamRespDTO.class)).toList();
    }

    @Override
    @Transactional
    public void update(Long id, TeamRequestDTO dto) {
        if (id == null) {
            throw TeamRuntimeException.noId();
        }

        // 1. 실제 Team 엔티티 조회 (DTO가 아니라)
        Team team = getTeam(id);

        // 2. 기본 필드 업데이트 (값이 null이 아니고 다를 때만)
        if (dto.getName() != null && !dto.getName().equals(team.getName())) {
            team.updateName(dto.getName());
        }

        if (dto.getFoundationDate() != null && !dto.getFoundationDate().equals(team.getFoundationDate())) {
            team.updateFoundationDate(dto.getFoundationDate());
        }

        teamRepository.save(team);
    }

    @Override
    @Transactional
    public void delete(Long id) {
        // teamRepository.deleteById(id);
        Team team = getTeam(id);
        stadiumTeamService.deleteByTeamId(id);
        team.deleteTeam();
        teamRepository.save(team);
    }

    private Team getTeam(Long id) {
        if (id == null) {
            throw TeamRuntimeException.noId();
        }
        return teamRepository.findById(id)
                .orElseThrow(() -> TeamRuntimeException.noEntityInDatabase());
    }
}
