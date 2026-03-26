package com.team_tree.urmole.domain.stadium.service.interfaces;

import java.util.List;

import com.team_tree.urmole.domain.stadium.model.Stadium;

public interface StadiumService {

    Long registerStadium(Stadium stadium); // 구장 등록

    List<Stadium> getAllStadiums(); // 전체 조회

    Stadium getStadiumById(Long id); // 상세 조회

    void updateStadium(Long id, Stadium stadium); // 정보 수정

    void deleteStadium(Long id); // 삭제 (Soft Delete)

    void refreshTotalSeats(Long stadiumId);

    Stadium getMyTeamDefaultStadium(); // 마이팀의 우선순위 0번 구장 조회

    List<Stadium> getMyTeamAllStadiums();

}
