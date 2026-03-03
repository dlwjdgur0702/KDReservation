package com.team_tree.urmole.domain.team.service.interfaces;

import com.team_tree.urmole.interfaces.dto.request.team.TeamCreateDTO;
import com.team_tree.urmole.interfaces.dto.request.team.TeamUpdateDTO;
import com.team_tree.urmole.interfaces.dto.response.PageRequestDTO;
import com.team_tree.urmole.interfaces.dto.response.PageResponseDTO;
import com.team_tree.urmole.interfaces.dto.response.team.TeamRespDTO;

public interface TeamService {
    public TeamRespDTO create(TeamCreateDTO dto);

    public TeamRespDTO findById(Long id);

    public PageResponseDTO<TeamRespDTO> findAll(PageRequestDTO dto);

    public TeamRespDTO update(Long id, TeamUpdateDTO dto);

    public void delete(Long id);
}
