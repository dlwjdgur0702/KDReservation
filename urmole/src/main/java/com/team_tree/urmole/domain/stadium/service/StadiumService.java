package com.team_tree.urmole.domain.stadium.service;

import java.util.List;

import com.team_tree.urmole.interfaces.dto.request.stadium.StadiumRequestDTO;
import com.team_tree.urmole.interfaces.dto.response.stadium.StadiumResponseDTO;

public interface StadiumService {

    public StadiumResponseDTO create(StadiumRequestDTO dto);    //경기장 생성

    public StadiumResponseDTO findById(Long id);

    public StadiumResponseDTO update(Long id, StadiumRequestDTO dto);   //경기장 수정

    public List<StadiumResponseDTO> findAll();

    public void delete(Long id);    //경기장 삭제

}
