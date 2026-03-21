package com.team_tree.urmole.domain.stadium.service.interfaces;

import java.util.List;
import java.util.Optional;

import com.team_tree.urmole.interfaces.dto.request.stadium.StadiumRequestDTO;
import com.team_tree.urmole.interfaces.dto.response.stadium.StadiumResponseDTO;

public interface StadiumService {

    public StadiumResponseDTO create(StadiumRequestDTO dto);    //경기장 생성

    public StadiumResponseDTO findById(Long id);

    public Optional<StadiumResponseDTO> findOptionalById(Long id);

    public StadiumResponseDTO update(Long id, StadiumRequestDTO dto);   //경기장 수정

    public List<StadiumResponseDTO> findAll();

    public void delete(Long id);    //경기장 삭제

}
