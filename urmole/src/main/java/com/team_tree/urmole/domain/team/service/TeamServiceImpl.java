package com.team_tree.urmole.domain.team.service;

import java.util.List;

import org.modelmapper.ModelMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.team_tree.urmole.domain.stadium.service.StadiumService;
import com.team_tree.urmole.domain.stadium_team.service.interfaces.StadiumTeamService;
import com.team_tree.urmole.domain.team.exception.TeamRuntimeException;
import com.team_tree.urmole.domain.team.model.Team;
import com.team_tree.urmole.domain.team.repository.TeamRepository;
import com.team_tree.urmole.domain.team.service.interfaces.TeamService;
import com.team_tree.urmole.interfaces.dto.request.stadium.StadiumRequestDTO;
import com.team_tree.urmole.interfaces.dto.request.stadium_team.StadiumTeamReqDTO;
import com.team_tree.urmole.interfaces.dto.request.team.TeamCreateReqDTO;
import com.team_tree.urmole.interfaces.dto.request.team.TeamUpdateReqDTO;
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

    public TeamRespDTO create(TeamCreateReqDTO dto) {
        Team team = Team.toEntity(dto.getName(), dto.getFoundationDate());
        return modelMapper.map(teamRepository.save(team), TeamRespDTO.class);
    }

    @Override
    @Transactional
    public TeamWithStadiumRespDTO createWithStadium(TeamCreateReqDTO dto) {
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
    @Transactional
    public TeamRespDTO update(Long id, TeamUpdateReqDTO dto) {
        Team team = getTeam(id);

        modelMapper.map(dto, team);
        Team updatedTeam = teamRepository.save(team);

        return modelMapper.map(updatedTeam, TeamRespDTO.class);
    }

    @Override
    @Transactional
    public void delete(Long id) {
        Team team = getTeam(id);
        teamRepository.delete(team);
    }

    private Team getTeam(Long id) {
        if (id == null) { throw TeamRuntimeException.noId(); }
        return teamRepository.findById(id)
                .orElseThrow(() -> TeamRuntimeException.noEntityInDatabase());
    }
}
