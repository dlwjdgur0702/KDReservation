package com.team_tree.urmole.domain.stadium.service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import org.modelmapper.ModelMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.team_tree.urmole.domain.stadium.service.interfaces.StadiumService;
import com.team_tree.urmole.infrastructure.persistence.entity.StadiumEntity;
import com.team_tree.urmole.infrastructure.persistence.repository.StadiumRepository;
import com.team_tree.urmole.interfaces.dto.request.stadium.StadiumRequestDTO;
import com.team_tree.urmole.interfaces.dto.response.stadium.StadiumResponseDTO;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class StadiumServiceImpl implements StadiumService {

    private final StadiumRepository stadiumRepository; // 경기장 불러오기
    private final ModelMapper modelMapper;

    @Transactional
    public StadiumResponseDTO create(StadiumRequestDTO dto) {
        StadiumEntity stadium = StadiumEntity.builder()
                .name(dto.getName())
                .address(dto.getAddress())
                .totalSeats(dto.getTotalSeats())
                .createdAt(LocalDateTime.now())
                .updatedAt(LocalDateTime.now())
                .build();

        StadiumEntity stadiumSaved = stadiumRepository.save(stadium);

        return modelMapper.map(stadiumSaved, StadiumResponseDTO.class);
    }

    public StadiumResponseDTO findById(Long id) {

        StadiumEntity stadium = stadiumRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("해당 팀을 찾을 수 없습니다."));

        StadiumResponseDTO responseDTO = modelMapper.map(stadium, StadiumResponseDTO.class);

        return responseDTO;
    }

    public Optional<StadiumResponseDTO> findOptionalById(Long id) {
        if (id == null) {
            return Optional.empty();
        }
        return Optional.of(modelMapper.map(stadiumRepository.findById(id), StadiumResponseDTO.class));
    }

    @Transactional
    public StadiumResponseDTO update(Long id, StadiumRequestDTO dto) {

        StadiumEntity stadium = stadiumRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("수정할 경기장이 없습니다."));

        stadium = StadiumEntity.builder()
                .id(id)
                .name(dto.getName())
                .address(dto.getAddress())
                .totalSeats(dto.getTotalSeats())
                .createdAt(stadium.getCreatedAt())
                .updatedAt(LocalDateTime.now())
                .build();

        StadiumEntity updateStadium = stadiumRepository.save(stadium);
        return modelMapper.map(updateStadium, StadiumResponseDTO.class);
    }

    @Transactional
    public void delete(Long id) {
        stadiumRepository.deleteById(id);
    }

    public List<StadiumResponseDTO> findAll() {

        List<StadiumResponseDTO> stadiums = stadiumRepository.findAll().stream()
                .map(stadium -> modelMapper.map(stadium, StadiumResponseDTO.class)).toList();

        return stadiums;
    }
}
