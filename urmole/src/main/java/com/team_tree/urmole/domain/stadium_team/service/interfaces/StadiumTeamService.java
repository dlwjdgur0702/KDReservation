package com.team_tree.urmole.domain.stadium_team.service.interfaces;

import com.team_tree.urmole.interfaces.dto.response.stadium.StadiumResponseDTO;
import com.team_tree.urmole.interfaces.dto.response.stadium_team.StadiumTeamRespDTO;
import com.team_tree.urmole.interfaces.dto.response.team.TeamRespDTO;

public interface StadiumTeamService {
    public StadiumTeamRespDTO create(TeamRespDTO teamDto, StadiumResponseDTO stadiumDto);

    public StadiumTeamRespDTO findById(Long id);

    public void delete(Long id);
}
