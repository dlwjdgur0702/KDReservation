package com.team_tree.urmole.domain.seat.service.interfaces;

import java.util.List;

import com.team_tree.urmole.domain.seat.model.Seat;
import com.team_tree.urmole.interfaces.dto.request.seat.SeatLayoutRequestDTO;

public interface SeatService {
    // 특정 구역 조회 (그리드용)
    List<Seat> findBySectionIdOrderByRowYAscColXAsc(Long sectionId);

    Seat findById(Long id); // 좌석 1개 찾기

    void delete(Long id); // 좌석 1개 삭제

    List<Seat> findAll(); // 전체 좌석 찾기

    void saveSeats(Long sectionId, SeatLayoutRequestDTO request);
}
