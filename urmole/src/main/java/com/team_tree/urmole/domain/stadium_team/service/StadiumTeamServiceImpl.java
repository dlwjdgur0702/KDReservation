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
import com.team_tree.urmole.interfaces.dto.response.stadium_team.StadiumTeamRespDTO;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class StadiumTeamServiceImpl implements StadiumTeamService {
    private final StadiumTeamRepository stadiumTeamRepository;
    private final TeamRepository teamRepository;
    private final StadiumRepository stadiumRepository;
    private final ModelMapper modelMapper;

    @Override
    @Transactional
    public void create(Long teamId, Long stadiumId, Boolean isHome, Integer priority) {
        if (teamId == null) {
            throw new IllegalArgumentException("Team ID cannot be null");
        }
        if (stadiumId == null) {
            throw new IllegalArgumentException("Stadium ID cannot be null");
        }
        Team team = teamRepository.findById(teamId).orElseThrow();
        Stadium stadium = stadiumRepository.findById(stadiumId).orElseThrow();
        StadiumTeam stadiumTeam = StadiumTeam.builder()
                .team(team)
                .stadium(stadium)
                .isHome(isHome)
                .priority(priority)
                .build();
        stadiumTeamRepository.save(stadiumTeam);
    }

    @Override
    @Transactional
    public void update(Long id, StadiumTeamReqDTO dto) {
        if (id == null) {
            throw new IllegalArgumentException("StadiumTeam ID cannot be null");
        }
        StadiumTeam stadiumTeam = stadiumTeamRepository.findById(id).orElseThrow();
        // Update the stadiumTeam with the values from dto
        stadiumTeam.setIsHome(dto.getIsHome());
        stadiumTeam.setPriority(dto.getPriority());
        stadiumTeamRepository.save(stadiumTeam);
    }

    @Override
    public StadiumTeamRespDTO findById(Long id) {
        StadiumTeam stadiumTeam = stadiumTeamRepository.findById(id).orElseThrow();
        return modelMapper.map(stadiumTeam, StadiumTeamRespDTO.class);
    }

    @Override
    @Transactional
    public void deleteByTeamId(Long teamId) {
        stadiumTeamRepository.deleteByTeamId(teamId);
    }

    @Override
    @Transactional
    public void delete(Long id) {
        stadiumTeamRepository.deleteById(id);
    }
}
