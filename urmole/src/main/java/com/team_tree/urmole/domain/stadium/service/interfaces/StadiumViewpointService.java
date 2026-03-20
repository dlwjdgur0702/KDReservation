package com.team_tree.urmole.domain.stadium.service.interfaces;

import com.team_tree.urmole.interfaces.dto.request.stadium.StadiumViewpointRequestDTO;
import com.team_tree.urmole.interfaces.dto.response.stadium.StadiumViewpointResponseDTO;

public interface StadiumViewpointService {
    
    public StadiumViewpointResponseDTO create(StadiumViewpointRequestDTO dto); //좌석 뷰 생성

    public StadiumViewpointResponseDTO findById(Long id);

    public StadiumViewpointResponseDTO update(Long id, StadiumViewpointRequestDTO dto);

    public void delete(Long id);

}
