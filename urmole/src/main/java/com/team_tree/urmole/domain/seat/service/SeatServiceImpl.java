package com.team_tree.urmole.domain.seat.service;

import org.springframework.stereotype.Service;
import com.team_tree.urmole.interfaces.dto.request.seat.SeatRequestDTO;
import com.team_tree.urmole.interfaces.dto.response.seat.SeatResponseDTO;
import java.util.List;

@Service // <--- 이게 있어야 컨트롤러에 주입됩니다!
public class SeatServiceImpl implements SeatService {

    @Override
    public SeatResponseDTO create(SeatRequestDTO dto) { return null; }

    @Override
    public SeatResponseDTO update(Long id, SeatRequestDTO dto) { return null; }

    @Override
    public SeatResponseDTO findById(Long id) { return null; }

    @Override
    public List<SeatResponseDTO> findAll() { return List.of(); }

    @Override
    public void delete(Long id) { }
}