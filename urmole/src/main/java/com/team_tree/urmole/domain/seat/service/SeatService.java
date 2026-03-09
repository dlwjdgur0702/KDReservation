package com.team_tree.urmole.domain.seat.service;

import java.util.List;

import com.team_tree.urmole.interfaces.dto.request.seat.SeatRequestDTO;
import com.team_tree.urmole.interfaces.dto.response.seat.SeatResponseDTO;

public interface SeatService {
    
    public SeatResponseDTO create(SeatRequestDTO dto);

    public SeatResponseDTO update(Long id, SeatRequestDTO dto);

    public SeatResponseDTO findById(Long id);

    public void delete(Long id);

    public List<SeatResponseDTO> findAll();

}
