package com.team_tree.urmole.domain.stadium_team.service;

import org.modelmapper.ModelMapper;
import org.springframework.stereotype.Service;

import com.team_tree.urmole.domain.stadium.model.Stadium;
import com.team_tree.urmole.domain.stadium_team.model.StadiumTeam;
import com.team_tree.urmole.domain.stadium_team.repository.StadiumTeamRepository;
import com.team_tree.urmole.domain.stadium_team.service.interfaces.StadiumTeamService;
import com.team_tree.urmole.domain.team.model.Team;
import com.team_tree.urmole.interfaces.dto.response.stadium.StadiumResponseDTO;
import com.team_tree.urmole.interfaces.dto.response.stadium_team.StadiumTeamRespDTO;
import com.team_tree.urmole.interfaces.dto.response.team.TeamRespDTO;

import lombok.RequiredArgsConstructor;


@Service
@RequiredArgsConstructor
public class StadiumTeamServiceImpl implements StadiumTeamService {
    private final StadiumTeamRepository stadiumTeamRepository;
    private final ModelMapper modelMapper;

    @Override
    public StadiumTeamRespDTO create(TeamRespDTO teamDto, StadiumResponseDTO stadiumDto) {
        Team team = modelMapper.map(teamDto, Team.class);
        Stadium stadium = modelMapper.map(stadiumDto, Stadium.class);
        StadiumTeam stadiumTeam = StadiumTeam.builder()
            .team(team)
            .stadium(stadium)
            .build();
        stadiumTeamRepository.save(stadiumTeam);
        return modelMapper.map(stadiumTeam, StadiumTeamRespDTO.class);
    }

    @Override
    public StadiumTeamRespDTO findById(Long id) {
        StadiumTeam stadiumTeam = stadiumTeamRepository.findById(id).orElseThrow();
        return modelMapper.map(stadiumTeam, StadiumTeamRespDTO.class);
    }

    @Override
    public void delete(Long id) {
        stadiumTeamRepository.deleteById(id);;
    }
}
