package com.team_tree.urmole.domain.stadium.service;

import java.time.LocalDateTime;

import org.modelmapper.ModelMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.team_tree.urmole.domain.stadium.model.StadiumViewpoint;
import com.team_tree.urmole.domain.stadium.service.interfaces.StadiumViewpointService;
import com.team_tree.urmole.infrastructure.persistence.entity.SeatEntity;
import com.team_tree.urmole.infrastructure.persistence.repository.SeatRepository;
import com.team_tree.urmole.infrastructure.persistence.repository.StadiumViewpointRepository;
import com.team_tree.urmole.interfaces.dto.request.stadium.StadiumViewpointRequestDTO;
import com.team_tree.urmole.interfaces.dto.response.stadium.StadiumViewpointResponseDTO;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class StadiumViewpointServiceImpl implements StadiumViewpointService {

    private final StadiumViewpointRepository stadiumViewpointRepository;
    private final ModelMapper modelMapper;
    private final SeatRepository seatRepository;

    @Transactional
    public StadiumViewpointResponseDTO create(StadiumViewpointRequestDTO dto) {

        SeatEntity seat = seatRepository.findById(dto.getSeatId())
                .orElseThrow(() -> new IllegalArgumentException("해당 좌석이 존재하지 않습니다."));

        StadiumViewpoint stadiumViewpoint = StadiumViewpoint.builder()
                .image_url(dto.getImage_url())
                .interruptedSight(dto.isInterruptedSight())
                .seat(seat)
                .created_at(LocalDateTime.now())
                .updated_at(LocalDateTime.now())
                .build();

        StadiumViewpoint stadiumViewpointSaved = stadiumViewpointRepository.save(stadiumViewpoint);

        return modelMapper.map(stadiumViewpointSaved, StadiumViewpointResponseDTO.class);
    }

    public StadiumViewpointResponseDTO findById(Long id) {

        StadiumViewpoint stadiumViewpoint = stadiumViewpointRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("해당 좌석뷰를 찾을 수 없습니다."));

        return modelMapper.map(stadiumViewpoint, StadiumViewpointResponseDTO.class);

    }

    @Transactional
    public StadiumViewpointResponseDTO update(Long id, StadiumViewpointRequestDTO dto) {

        StadiumViewpoint stadiumViewpoint = stadiumViewpointRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("수정할 좌석뷰가 없습니다."));

        SeatEntity seat = seatRepository.findById(dto.getSeatId())
                .orElseThrow(() -> new IllegalArgumentException("해당 좌석이 존재하지 않습니다."));

        stadiumViewpoint = StadiumViewpoint.builder()
                .id(id)
                .image_url(dto.getImage_url())
                .interruptedSight(dto.isInterruptedSight())
                .seat(seat)
                .created_at(stadiumViewpoint.getCreated_at())
                .updated_at(LocalDateTime.now())
                .build();

        StadiumViewpoint updateViewpoint = stadiumViewpointRepository.save(stadiumViewpoint);
        return modelMapper.map(updateViewpoint, StadiumViewpointResponseDTO.class);
    }

    @Transactional
    public void delete(Long id) {

        stadiumViewpointRepository.deleteById(id);
    }
}
