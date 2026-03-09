package com.team_tree.urmole.domain.stadium_team.service;

import org.modelmapper.ModelMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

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

import lombok.RequiredArgsConstructor;


@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class StadiumTeamServiceImpl implements StadiumTeamService {
    private final StadiumTeamRepository stadiumTeamRepository;
    private final TeamRepository teamRepository;
    private final StadiumRepository stadiumRepository;
    private final ModelMapper modelMapper;

    @Override
    @Transactional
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

    @Transactional
    public StadiumTeamRespDTO update(Long id, StadiumTeamReqDTO dto) {
        // if (id == null) { throw }
        // TODO Exception처리
        StadiumTeam stadiumTeam = stadiumTeamRepository.findById(id).orElseThrow();
        stadiumTeam.setIsHome(dto.getIsHome());
        stadiumTeam.setPriority(dto.getPriority());
        stadiumTeam = stadiumTeamRepository.save(stadiumTeam);
        StadiumTeamRespDTO result = modelMapper.map(stadiumTeam, StadiumTeamRespDTO.class);
        return result;
    }

    @Override
    @Transactional
    public void delete(Long id) {
        stadiumTeamRepository.deleteById(id);
    }

    @Override
    @Transactional
    public void deleteByTeamId(Long teamId) {
        stadiumTeamRepository.deleteByTeamId(teamId);
    }
}
