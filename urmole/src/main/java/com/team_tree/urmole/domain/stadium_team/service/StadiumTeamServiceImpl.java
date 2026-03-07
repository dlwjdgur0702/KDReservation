package com.team_tree.urmole.domain.stadium_team.service;

import org.modelmapper.ModelMapper;
import org.springframework.stereotype.Service;

import com.team_tree.urmole.domain.stadium.model.Stadium;
import com.team_tree.urmole.domain.stadium.repository.StadiumRepository;
import com.team_tree.urmole.domain.stadium_team.model.StadiumTeam;
import com.team_tree.urmole.domain.stadium_team.repository.StadiumTeamRepository;
import com.team_tree.urmole.domain.stadium_team.service.interfaces.StadiumTeamService;
import com.team_tree.urmole.domain.team.model.Team;
import com.team_tree.urmole.domain.team.repository.TeamRepository;
import com.team_tree.urmole.interfaces.dto.request.stadium_team.StadiumTeamReqDTO;
import com.team_tree.urmole.interfaces.dto.response.stadium.StadiumResponseDTO;
import com.team_tree.urmole.interfaces.dto.response.stadium_team.StadiumTeamRespDTO;
import com.team_tree.urmole.interfaces.dto.response.team.TeamRespDTO;

import lombok.RequiredArgsConstructor;


@Service
@RequiredArgsConstructor
public class StadiumTeamServiceImpl implements StadiumTeamService {
    private final StadiumTeamRepository stadiumTeamRepository;
    private final TeamRepository teamRepository;
    private final StadiumRepository stadiumRepository;
    private final ModelMapper modelMapper;

    public StadiumTeamRespDTO create(StadiumTeamReqDTO dto) {
        Team team = teamRepository.findById(dto.getTeamId()).orElseThrow();
        Stadium stadium = stadiumRepository.findById(dto.getStadium().getId()).orElseThrow();
        StadiumTeam stadiumTeam = StadiumTeam.builder()
            .team(team)
            .stadium(stadium)
            .isHome(dto.getIsHome())
            .priority(dto.getPriority())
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
