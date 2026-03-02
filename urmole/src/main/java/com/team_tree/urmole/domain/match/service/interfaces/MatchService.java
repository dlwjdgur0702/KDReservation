package com.team_tree.urmole.domain.match.service.interfaces;

import com.team_tree.urmole.interfaces.dto.request.match.MatchCreateDTO;
import com.team_tree.urmole.interfaces.dto.request.match.MatchSearchRequestDTO;
import com.team_tree.urmole.interfaces.dto.request.match.MatchUpdateDTO;
import com.team_tree.urmole.interfaces.dto.response.PageRequestDTO;
import com.team_tree.urmole.interfaces.dto.response.PageResponseDTO;
import com.team_tree.urmole.interfaces.dto.response.match.MatchRespDTO;

public interface MatchService {
    public PageResponseDTO<MatchRespDTO> findAll(PageRequestDTO dto);

    PageResponseDTO<MatchRespDTO> search(MatchSearchRequestDTO searchDTO, PageRequestDTO pageDTO);

    public MatchRespDTO findById(Long id);
    
    public MatchRespDTO create(MatchCreateDTO dto);

    public MatchRespDTO update(Long id, MatchUpdateDTO dto);

    public void delete(Long id);
}
