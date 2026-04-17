package com.team_tree.urmole.domain.seat.service;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.team_tree.urmole.domain.seat.model.SeatSection;
import com.team_tree.urmole.domain.seat.model.SeatType;
import com.team_tree.urmole.domain.seat.service.interfaces.SeatSectionService;
import com.team_tree.urmole.global.error.exception.GlobalRuntimeException;
import com.team_tree.urmole.infrastructure.persistence.entity.StadiumEntity;
import com.team_tree.urmole.infrastructure.persistence.repository.SeatRepository;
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
    private final ObjectMapper objectMapper;
    private final SeatRepository seatRepository;

    // ModelMapper 제거 및 수동 매핑으로 변경 by khj
    // fromEntity 메서드로 매핑 로직 이동 by khj
    // private final ModelMapper modelMapper;

    @Override
    @Transactional
    public SeatSection create(SeatSection seatSection) {
        StadiumEntity stadium = stadiumRepository.findById(seatSection.getStadium().getId())
                .orElseThrow(() -> GlobalRuntimeException.ENTITY_NOT_FOUND());
        System.out.println(stadium.getId());
        SeatSectionEntity section = SeatSectionEntity.builder()
                .name(seatSection.getName())
                .properName(seatSection.getProperName())
                .floor(seatSection.getFloor())
                .priceMultiplier(seatSection.getPriceMultiplier())
                .price(seatSection.getPrice())
                .status(seatSection.getStatus())
                .color(seatSection.getColor())
                .sectionLayout(seatSection.getSectionLayout())
                .seatStartDirection(seatSection.getSeatStartDirection())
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

        SeatSection domain = SeatSection.fromEntity(entity);
        // 단일 조회 시에도 좌석 수 세팅
        domain.setCapacity((int) seatRepository.countBySectionId(id, SeatType.regular));

        return domain;
    }

    @Override
    public List<SeatSection> findByStadiumId(Long stadiumId) {
        List<SeatSectionEntity> entities = seatSectionRepository.findByStadiumId(stadiumId);

        return entities.stream()
                .map(entity -> {
                    SeatSection domain = SeatSection.fromEntity(entity);
                    // 구역 목록 조회 시 좌석 수 세팅 (작성하신 코드 확인됨)
                    domain.setCapacity((int) seatRepository.countBySectionId(entity.getId(), SeatType.regular));
                    return domain;
                })
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public List<SeatSection> findAllWithStadium() {
        return seatSectionRepository.findAllWithStadium()
                .stream()
                .map(entity -> {
                    SeatSection domain = SeatSection.fromEntity(entity);
                    // 전체 조회 시에도 좌석 수 세팅
                    domain.setCapacity((int) seatRepository.countBySectionId(entity.getId(), SeatType.regular));
                    return domain;
                })
                .toList();
    }

    @Override
    @Transactional
    public SeatSection update(Long id, SeatSection seatSection) {
        SeatSectionEntity entity = getSection(id);

        
        
        SeatSectionEntity section = SeatSectionEntity.builder()
                .id(entity.getId())
                .name(seatSection.getName() == null ? entity.getName() : seatSection.getName())
                .properName(seatSection.getProperName() == null ? entity.getProperName() : seatSection.getProperName())
                .floor(seatSection.getFloor() == null ? entity.getFloor() : seatSection.getFloor())
                .priceMultiplier(seatSection.getPriceMultiplier() == null ? entity.getPriceMultiplier() : seatSection.getPriceMultiplier())
                .price(seatSection.getPrice() == null ? entity.getPrice() : seatSection.getPrice())
                .color(seatSection.getColor() == null ? entity.getColor() : seatSection.getColor())
                .sectionLayout(seatSection.getSectionLayout() == null ? entity.getSectionLayout() : seatSection.getSectionLayout())
                .seatStartDirection(seatSection.getSeatStartDirection() == null ? entity.getSeatStartDirection() : seatSection.getSeatStartDirection())
                .status(seatSection.getStatus() == null ? entity.getStatus() : seatSection.getStatus())
                .createdAt(entity.getCreatedAt())
                .updatedAt(LocalDateTime.now())
                .stadium(seatSection.getStadium() == null ? entity.getStadium() : seatSection.getStadium().toEntity())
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

    @Override
    @Transactional
    public void saveLayout(Long sectionId, Object layoutData) {
        SeatSectionEntity section = seatSectionRepository.findById(sectionId)
                .orElseThrow(() -> new RuntimeException("구역을 찾을 수 없습니다."));

        try {
            // 객체를 JSON 문자열로 변환하여 저장
            String jsonLayout = objectMapper.writeValueAsString(layoutData);
            section.updateSectionLayout(jsonLayout);
        } catch (JsonProcessingException e) {
            throw new RuntimeException("좌석 레이아웃 저장 중 오류 발생", e);
        }
    }

    @Override
    public Object getLayout(Long sectionId) {
        SeatSectionEntity section = seatSectionRepository.findById(sectionId)
                .orElseThrow(() -> new RuntimeException("구역을 찾을 수 없습니다."));

        try {
            if (section.getSectionLayout() == null)
                return null;
            // JSON 문자열을 다시 객체로 변환하여 반환
            return objectMapper.readValue(section.getSectionLayout(), Object.class);
        } catch (JsonProcessingException e) {
            throw new RuntimeException("좌석 레이아웃 조회 중 오류 발생", e);
        }
    }
}