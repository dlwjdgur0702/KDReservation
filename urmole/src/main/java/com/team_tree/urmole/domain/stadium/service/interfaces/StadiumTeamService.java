package com.team_tree.urmole.domain.stadium.service.interfaces;

import java.util.List;

import com.team_tree.urmole.domain.stadium.model.StadiumTeam;

public interface StadiumTeamService {

    //팀에 구장 등록 (제1구장 중복 검증 로직 포함)
    void registerStadiumToTeam(StadiumTeam stadiumTeam);

    //특정 팀에 연결된 모든 구장 목록 조회
    List<StadiumTeam> getStadiumsByTeam(Long teamId);

    //팀과 구장의 연결 해제 (삭제)
    void removeStadiumFromTeam(Long stadiumTeamId);
    
}
