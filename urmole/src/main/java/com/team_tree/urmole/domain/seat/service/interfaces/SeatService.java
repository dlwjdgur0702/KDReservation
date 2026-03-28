package com.team_tree.urmole.domain.seat.service.interfaces;

import java.util.List;

import com.team_tree.urmole.domain.seat.model.Seat;
import com.team_tree.urmole.infrastructure.persistence.entity.SeatEntity;
import com.team_tree.urmole.interfaces.dto.request.seat.SeatCreateRequestDTO;
import com.team_tree.urmole.interfaces.dto.request.seat.SeatLayoutUpdateDTO;

public interface SeatService {

    // 열 생성
    // List<Seat> createSeatsByRow(SeatCreateRequestDTO request);

    // 구역 레이아웃 편집 (통로/기둥 등 일괄)
    // List<Seat> updateLayout(SeatLayoutUpdateDTO request);

    // 특정 구역 조회 (그리드용)
    List<SeatEntity> findBySectionIdOrderByRowYAscColXAsc(Long sectionId);

    Seat findById(Long id); // 좌석 1개 찾기

    void delete(Long id); // 좌석 1개 삭제

    // void deleteRowSeats(String rowName, Long sectionId); // 열 전체 좌석 삭제

    List<Seat> findAll(); // 전체 좌석 찾기

    void saveSeats(Long sectionId, com.team_tree.urmole.interfaces.dto.request.seat.SeatLayoutRequestDTO request);

}
