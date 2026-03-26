package com.team_tree.urmole.domain.seat.service;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.team_tree.urmole.domain.seat.model.SeatSection;
import com.team_tree.urmole.domain.seat.service.interfaces.SeatSectionService;
import com.team_tree.urmole.global.error.exception.GlobalRuntimeException;
import com.team_tree.urmole.infrastructure.persistence.entity.StadiumEntity;
import com.team_tree.urmole.infrastructure.persistence.repository.SeatSectionRepository;
import com.team_tree.urmole.infrastructure.persistence.repository.StadiumRepository;

import lombok.RequiredArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

import com.team_tree.urmole.infrastructure.persistence.entity.SeatSectionEntity;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class SeatSectionServiceImpl implements SeatSectionService {

    private final SeatSectionRepository seatSectionRepository;
    private final StadiumRepository stadiumRepository;

    // ModelMapper 제거 및 수동 매핑으로 변경 by khj
    // fromEntity 메서드로 매핑 로직 이동 by khj
    // private final ModelMapper modelMapper;

    @Override
    @Transactional
    public SeatSection create(SeatSection seatSection) {
        StadiumEntity stadium = stadiumRepository.findById(seatSection.getStadium().getId())
                .orElseThrow(() -> new RuntimeException("해당 경기장을 찾을 수 없습니다."));

        SeatSectionEntity section = SeatSectionEntity.builder()
                .name(seatSection.getName())
                .number(seatSection.getNumber())
                .floor(seatSection.getFloor())
                .priceMultiplier(seatSection.getPriceMultiplier())
                .price(seatSection.getPrice())
                .color(seatSection.getColor())
                .status(seatSection.getStatus())
                .createdAt(LocalDateTime.now())
                .updatedAt(LocalDateTime.now())
                .stadium(stadium)
                .build();

        SeatSectionEntity saved = seatSectionRepository.save(section);

        return SeatSection.fromEntity(saved);
    }

    @Override
    @Transactional
    public SeatSection findByIdWithStadium(Long id) {
        SeatSectionEntity entity = seatSectionRepository.findByIdWithStadium(id)
                .orElseThrow(() -> new RuntimeException("해당 섹션을 찾을 수 없음"));

        return SeatSection.fromEntity(entity);
    }

    @Override
    public List<SeatSection> findByStadiumId(Long stadiumID) {
        List<SeatSectionEntity> sections = seatSectionRepository.findByStadiumId(stadiumID);

        return sections.stream()
                .map(SeatSection::fromEntity)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public List<SeatSection> findAllWithStadium() {
        return seatSectionRepository
                .findAllWithStadium()
                .stream()
                .map(section -> SeatSection.fromEntity(section))
                .toList();
    }

    @Override
    @Transactional
    public SeatSection update(Long id, SeatSection seatSection) {

        StadiumEntity stadium = stadiumRepository.findById(seatSection.getStadium().getId())
                .orElseThrow(() -> new RuntimeException("해당 경기장을 찾을 수 없습니다."));

        SeatSectionEntity sections = getSection(id);

        SeatSectionEntity section = SeatSectionEntity.builder()
                .id(id)
                .name(seatSection.getName())
                .number(seatSection.getNumber())
                .floor(seatSection.getFloor())
                .priceMultiplier(seatSection.getPriceMultiplier())
                .price(seatSection.getPrice())
                .color(seatSection.getColor())
                .status(seatSection.getStatus())
                .createdAt(sections.getCreatedAt())
                .updatedAt(LocalDateTime.now())
                .stadium(stadium)
                .build();

        SeatSectionEntity updateSeatSection = seatSectionRepository.save(section);
        return SeatSection.fromEntity(updateSeatSection);
    }

    // 섹션 단일 조회 메서드 by khj
    private SeatSectionEntity getSection(Long id) {
        if (id == null) {
            throw GlobalRuntimeException.NO_ID();
        }
        // 예외처리 globalRuntimeException으로 적용 필요
        return seatSectionRepository.findById(id)
                .orElseThrow(() -> GlobalRuntimeException.ENTITY_NOT_FOUND());
    }
}