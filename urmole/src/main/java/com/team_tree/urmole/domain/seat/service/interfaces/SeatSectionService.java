package com.team_tree.urmole.domain.seat.service.interfaces;

import java.util.List;

import com.team_tree.urmole.domain.seat.model.SeatSection;
import com.team_tree.urmole.interfaces.dto.request.seat.SeatSectionRepuestDTO;

public interface SeatSectionService {
    public SeatSection create(SeatSectionRepuestDTO dto);

    public List<SeatSection> findByStadiumId(Long stadiumID);

    public List<SeatSection> findAllWithStadium();

    public SeatSection findByIdWithStadium(Long id);

    public SeatSection update(Long id, SeatSectionRepuestDTO dto);

    public void delete(Long id);
}
