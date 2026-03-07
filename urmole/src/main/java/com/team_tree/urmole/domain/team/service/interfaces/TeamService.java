package com.team_tree.urmole.domain.team.service.interfaces;

import java.util.List;

import com.team_tree.urmole.interfaces.dto.request.team.TeamCreateReqDTO;
import com.team_tree.urmole.interfaces.dto.request.team.TeamUpdateReqDTO;
import com.team_tree.urmole.interfaces.dto.response.team.TeamRespDTO;
import com.team_tree.urmole.interfaces.dto.response.team.TeamWithStadiumRespDTO;

public interface TeamService {
    public TeamWithStadiumRespDTO createWithStadium(TeamCreateReqDTO dto);

    public TeamWithStadiumRespDTO findWithStadiumsById(Long id);

    public TeamRespDTO findById(Long id);

    public List<TeamWithStadiumRespDTO> findAll();

    public TeamRespDTO update(Long id, TeamUpdateReqDTO dto);

    public void delete(Long id);
}
