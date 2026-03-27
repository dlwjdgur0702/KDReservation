package com.team_tree.urmole.domain.seat.service.interfaces;

import java.util.List;

import com.team_tree.urmole.domain.seat.model.SeatSection;

public interface SeatSectionService {

    SeatSection create(SeatSection seatSection);

    SeatSection update(Long id, SeatSection seatSection);

    SeatSection findByIdWithStadium(Long id);

    List<SeatSection> findByStadiumId(Long stadiumId);

    List<SeatSection> findAllWithStadium();

    void saveLayout(Long sectionId, Object layoutData); // 도면 저장

    Object getLayout(Long sectionId); // 도면 불러오기
}
