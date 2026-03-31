package com.team_tree.urmole.domain.stadium.service.interfaces;

import com.team_tree.urmole.domain.stadium.model.StadiumViewpoint;

public interface StadiumViewpointService {
    
    StadiumViewpoint create(StadiumViewpoint stadiumViewpoint); //좌석 뷰 생성

    StadiumViewpoint findById(Long id);

    StadiumViewpoint update(Long id, StadiumViewpoint stadiumViewpoint);

    void delete(Long id);

}
