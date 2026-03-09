package com.team_tree.urmole.domain.team.service.interfaces;

import java.util.List;

import com.team_tree.urmole.interfaces.dto.request.team.TeamRequestDTO;
import com.team_tree.urmole.interfaces.dto.response.team.TeamRespDTO;
import com.team_tree.urmole.interfaces.dto.response.team.TeamWithStadiumRespDTO;

public interface TeamService {
    public TeamWithStadiumRespDTO createWithStadium(TeamRequestDTO dto);

    public TeamWithStadiumRespDTO findWithStadiumsById(Long id);

    public TeamRespDTO findById(Long id);

    public List<TeamWithStadiumRespDTO> findAll();

    public List<TeamRespDTO> findAllWithoutStadiums();

    public TeamWithStadiumRespDTO update(Long id, TeamRequestDTO dto);

    public void delete(Long id);
}
