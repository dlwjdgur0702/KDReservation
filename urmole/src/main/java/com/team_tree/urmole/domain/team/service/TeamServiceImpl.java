package com.team_tree.urmole.domain.team.service;

import java.util.HashSet;
import java.util.Iterator;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.function.Function;
import java.util.stream.Collectors;

import org.modelmapper.ModelMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.team_tree.urmole.domain.stadium.model.Stadium;
import com.team_tree.urmole.domain.stadium.service.StadiumService;
import com.team_tree.urmole.domain.stadium_team.model.StadiumTeam;
import com.team_tree.urmole.domain.stadium_team.service.interfaces.StadiumTeamService;
import com.team_tree.urmole.domain.team.exception.TeamRuntimeException;
import com.team_tree.urmole.domain.team.model.Team;
import com.team_tree.urmole.domain.team.repository.TeamRepository;
import com.team_tree.urmole.domain.team.service.interfaces.TeamService;
import com.team_tree.urmole.interfaces.dto.request.stadium.StadiumRequestDTO;
import com.team_tree.urmole.interfaces.dto.request.stadium_team.StadiumTeamReqDTO;
import com.team_tree.urmole.interfaces.dto.request.team.TeamRequestDTO;
import com.team_tree.urmole.interfaces.dto.response.stadium.StadiumResponseDTO;
import com.team_tree.urmole.interfaces.dto.response.stadium_team.StadiumTeamRespDTO;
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
    private final StadiumService stadiumService;
    private final StadiumTeamService stadiumTeamService;
    private final ModelMapper modelMapper;

    public TeamRespDTO create(TeamRequestDTO dto) {
        Team team = Team.toEntity(dto.getName(), dto.getFoundationDate());
        return modelMapper.map(teamRepository.save(team), TeamRespDTO.class);
    }

    @Override
    @Transactional
    public TeamWithStadiumRespDTO createWithStadium(TeamRequestDTO dto) {
        TeamRespDTO teamRespDTO = create(dto);
        
        List<StadiumTeamRespDTO> stadiumTeams = dto
            .getStadiumTeams()
            .stream()
            .map(s -> {
                StadiumRequestDTO stadiumReq = StadiumRequestDTO.builder()
                    .address(s.getStadium().getAddress())
                    .name(s.getStadium().getName())
                    .totalSeats(s.getStadium().getTotalSeats())
                    .build();
                
                StadiumResponseDTO stadiumResp = s.getStadium().getId() == null ? stadiumService.create(stadiumReq) : stadiumService.findById(s.getStadium().getId());
                
                s.setTeamId(teamRespDTO.getId());
                stadiumReq.setId(stadiumResp.getId());
                s.setStadium(stadiumReq);
                
                StadiumTeamRespDTO stadiumTeamResp = stadiumTeamService.create(s);
                return stadiumTeamResp;
            })
            .toList();
            
            

        TeamWithStadiumRespDTO result = TeamWithStadiumRespDTO.builder()
            .id(teamRespDTO.getId())
            .name(teamRespDTO.getName())
            .foundationDate(teamRespDTO.getFoundationDate())
            .createdAt(teamRespDTO.getCreatedAt())
            .updatedAt(teamRespDTO.getUpdatedAt())
            .stadiumTeams(stadiumTeams)
            .build();

        return result;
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
        return teamRepository.findAll().stream().map(team -> modelMapper.map(team, TeamRespDTO.class)).toList();
    }

    @Override
    @Transactional
    public TeamWithStadiumRespDTO update(Long id, TeamRequestDTO dto) {
        if (id == null) { throw TeamRuntimeException.noId(); }
        
        // 1. 실제 Team 엔티티 조회 (DTO가 아니라)
        Team team = teamRepository.findWithStadiumsById(id)
                .orElseThrow(() -> TeamRuntimeException.noEntityInDatabase());
        
        // 2. 기본 필드 업데이트 (값이 null이 아니고 다를 때만)
        if (dto.getName() != null && !dto.getName().equals(team.getName())) {
            team.updateName(dto.getName());
        }
        
        if (dto.getFoundationDate() != null && !dto.getFoundationDate().equals(team.getFoundationDate())) {
            team.updateFoundationDate(dto.getFoundationDate());
        }
        
        // 3. Diff기반 업데이트
        updateStadiumTeams(team, dto.getStadiumTeams());
        
        // 4. 변경사항 저장 후 DTO로 변환 반환
        teamRepository.save(team);
        return team.toDTO();
    }

    private void updateStadiumTeamsEfficient(Team team, List<StadiumTeamReqDTO> newStadiumTeams) {
        Map<Long, StadiumTeam> existingMap = team.getStadiumTeams().stream()
            .collect(Collectors.toMap(st -> st.getStadium().getId(), Function.identity()));
        
        Set<Long> processedStadiumIds = new HashSet<>();
        
        for (StadiumTeamReqDTO dto : newStadiumTeams) {
            Long stadiumId = dto.getStadium().getId();
            processedStadiumIds.add(stadiumId);
            
            StadiumTeam existing = existingMap.get(stadiumId);
            
            if (existing == null) {
                // 새것 추가
                StadiumResponseDTO stadiumDto = stadiumService.findById(stadiumId);
                if (stadiumDto == null) { stadiumDto = stadiumService.create(dto.getStadium()); }
                Stadium stadium = modelMapper.map(stadiumDto, Stadium.class);
                // StadiumTeam newStadiumTeam = StadiumTeam.builder()
                //     .team(team)
                //     .stadium(stadium)
                //     .isHome(dto.getIsHome() != null ? dto.getIsHome() : false)
                //     .priority(dto.getPriority() != null ? dto.getPriority() : 0)
                //     .build();
                StadiumTeam newStadiumTeam = modelMapper.map(stadiumTeamService.create(dto), StadiumTeam.class);
                
                team.addStadiumTeam(newStadiumTeam);
            } else {
                if (existing.isHome() != dto.getIsHome()) { existing.setIsHome(dto.getIsHome()); }
                if (existing.getPriority() != dto.getPriority()) { existing.setPriority(dto.getPriority()); }
                
            }
        }
        
        // 요청에 없는 기존것들 제거!
        team.getStadiumTeams().removeIf(st -> {
            if (!processedStadiumIds.contains(st.getStadium().getId())) {
                stadiumTeamService.delete(st.getId());
                return true;
            } else {
                return false;
            }
        });
    }

    @Transactional
    private void updateStadiumTeams(Team team, List<StadiumTeamReqDTO> newStadiumTeams) {
        // 삭제 - orphanRemoval=true로 인해 자동 처리됨
        team.getStadiumTeams().clear();

        // 추가
        if (newStadiumTeams != null) {
            newStadiumTeams.forEach(req -> {
                Optional<StadiumResponseDTO> opStadium = stadiumService.findOptionalById(req.getStadium().getId());
                StadiumResponseDTO stadium = opStadium.isPresent() ? opStadium.get() : stadiumService.create(req.getStadium());
                req.setTeamId(team.getId());
                req.setStadium(modelMapper.map(stadium, StadiumRequestDTO.class));
                stadiumTeamService.create(req);
            });
        }
    }

    @Override
    @Transactional
    public void delete(Long id) {
        teamRepository.deleteById(id);
    }

    private Team getTeam(Long id) {
        if (id == null) { throw TeamRuntimeException.noId(); }
        return teamRepository.findById(id)
                .orElseThrow(() -> TeamRuntimeException.noEntityInDatabase());
    }
}
