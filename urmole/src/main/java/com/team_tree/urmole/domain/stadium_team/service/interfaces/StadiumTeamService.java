package com.team_tree.urmole.domain.stadium_team.service.interfaces;

import com.team_tree.urmole.interfaces.dto.request.stadium_team.StadiumTeamReqDTO;
import com.team_tree.urmole.interfaces.dto.response.stadium_team.StadiumTeamRespDTO;

public interface StadiumTeamService {
    public StadiumTeamRespDTO create(StadiumTeamReqDTO dto);

    public StadiumTeamRespDTO findById(Long id);

    public StadiumTeamRespDTO update(Long id, StadiumTeamReqDTO dto);

    public void delete(Long id);
}
