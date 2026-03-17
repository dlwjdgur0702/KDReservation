package com.team_tree.urmole.domain.team.service.interfaces;

import java.util.List;

import org.springframework.web.multipart.MultipartFile;

import com.team_tree.urmole.domain.team.model.Team;
import com.team_tree.urmole.infrastructure.persistence.entity.TeamEntity;
import com.team_tree.urmole.interfaces.dto.request.team.TeamRequestDTO;
import com.team_tree.urmole.interfaces.dto.request.team.TeamStadiumAddedReqDTO;

public interface TeamService {
    public Team create(TeamRequestDTO dto);

    public Team findById(Long id);

    public List<Team> findAll();

    public Team update(Long id, TeamRequestDTO dto);

    public Team delete(Long id);

    public Team addStadiums(Long teamId, Long stadiumId, TeamStadiumAddedReqDTO reqDto);

    public Team removeStadium(Long teamId, Long stadiumTeamId);

    public Team addLogo(Long teamId, MultipartFile file);

    public Team updateLogo(Long teamId, MultipartFile file);

    public Team deleteLogo(Long teamId);
}
