package com.team_tree.urmole.domain.stadium.service;

import java.time.LocalDateTime;
import java.util.List;

import org.modelmapper.ModelMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.team_tree.urmole.domain.stadium.model.Stadium;
import com.team_tree.urmole.infrastructure.persistence.entity.StadiumEntity;
import com.team_tree.urmole.infrastructure.persistence.repository.StadiumRepository;
import com.team_tree.urmole.interfaces.dto.request.stadium.StadiumRequestDTO;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class StadiumServiceImpl implements StadiumService {

    private final StadiumRepository stadiumRepository; // 경기장 불러오기
    private final ModelMapper modelMapper;

    @Override
    @Transactional
    public Stadium create(StadiumRequestDTO dto) {
        StadiumEntity stadium = StadiumEntity.builder()
                .name(dto.getName())
                .address(dto.getAddress())
                .totalSeats(dto.getTotalSeats())
                .createdAt(LocalDateTime.now())
                .updatedAt(LocalDateTime.now())
                .build();

        StadiumEntity stadiumSaved = stadiumRepository.save(stadium);

        return Stadium.fromEntity(stadiumSaved);
    }

    @Override
    public Stadium findById(Long id) {

        StadiumEntity stadium = stadiumRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("해당 팀을 찾을 수 없습니다."));

        return modelMapper.map(stadium, Stadium.class);

    }

    @Override
    @Transactional
    public Stadium update(Long id, StadiumRequestDTO dto) {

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
        return Stadium.fromEntity(updateStadium);
    }
    
    @Override
    @Transactional
    public void delete(Long id) {
        stadiumRepository.deleteById(id);
    }

    @Override
    public List<Stadium> findAll() {

        List<Stadium> stadiums = stadiumRepository.findAll().stream()
                .map(Stadium::fromEntity).toList();

        return stadiums;
    }
}
