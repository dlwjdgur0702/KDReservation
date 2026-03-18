package com.team_tree.urmole.domain.seat.service;

import java.util.List;

import com.team_tree.urmole.interfaces.dto.request.seat.SeatSectionRepuestDTO;
import com.team_tree.urmole.interfaces.dto.response.seat.SeatSectionResponseDTO;

public interface SeatSectionService {
    
    public SeatSectionResponseDTO create(SeatSectionRepuestDTO dto);
    
    public SeatSectionResponseDTO update(Long id, SeatSectionRepuestDTO dto);

    public SeatSectionResponseDTO findById(Long id);

    public List<SeatSectionResponseDTO> findAll();

    public void delete(Long id);

    public List<SeatSectionResponseDTO> findByStadiumId(Long stadiumID);

}
