package com.team_tree.urmole.domain.stadium.service;

import java.util.List;

import com.team_tree.urmole.domain.stadium.model.Stadium;
import com.team_tree.urmole.interfaces.dto.request.stadium.StadiumRequestDTO;

public interface StadiumService {

    public Stadium create(StadiumRequestDTO dto);    //경기장 생성

    public Stadium findById(Long id);

    public Stadium update(Long id, StadiumRequestDTO dto);   //경기장 수정

    public List<Stadium> findAll();

    public void delete(Long id);    //경기장 삭제

}
