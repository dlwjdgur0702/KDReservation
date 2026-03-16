package com.team_tree.urmole.domain.seat.service;

import org.springframework.stereotype.Service;
import com.team_tree.urmole.interfaces.dto.request.seat.SeatSectionRepuestDTO;
import com.team_tree.urmole.interfaces.dto.response.seat.SeatSectionResponseDTO;
import java.util.List;

@Service
public class SeatSectionServiceImpl implements SeatSectionService {

    @Override
    public SeatSectionResponseDTO create(SeatSectionRepuestDTO dto) { return null; }

    @Override
    public SeatSectionResponseDTO update(Long id, SeatSectionRepuestDTO dto) { return null; }

    @Override
    public SeatSectionResponseDTO findById(Long id) { return null; }

    @Override
    public List<SeatSectionResponseDTO> findAll() { return List.of(); }

    @Override
    public void delete(Long id) { }
}