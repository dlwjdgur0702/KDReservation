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

    // TODO: 이 로직에 Update도 속해 있음, 이 후 예약과 MatchSeat랑 연결되면 삭제 불가능해지고, 무시하고 seat만 삭제했을 때 예약 내용에 좌석이 사라짐. 그러므로 로직 수정은 필수.
    void saveSeats(Long sectionId, SeatLayoutRequestDTO request);
}
