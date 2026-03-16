package com.team_tree.urmole.domain.stadium_team.service.interfaces;

import com.team_tree.urmole.interfaces.dto.request.stadium_team.StadiumTeamReqDTO;
import com.team_tree.urmole.interfaces.dto.response.stadium_team.StadiumTeamRespDTO;

public interface StadiumTeamService {
    public void create(Long teamId, Long stadiumId, Boolean isHome, Integer priority);

    public StadiumTeamRespDTO findById(Long id);

    public void update(Long id, StadiumTeamReqDTO dto);

    public void deleteByTeamId(Long teamId);

    public void delete(Long id);
}
