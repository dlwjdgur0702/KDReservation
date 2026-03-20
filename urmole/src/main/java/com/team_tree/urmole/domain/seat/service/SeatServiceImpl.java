package com.team_tree.urmole.domain.seat.service;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.team_tree.urmole.domain.seat.exception.SeatRuntimeException;
import com.team_tree.urmole.domain.seat.model.Seat;
import com.team_tree.urmole.domain.seat.model.SeatStatus;
import com.team_tree.urmole.domain.seat.service.interfaces.SeatService;
import com.team_tree.urmole.infrastructure.persistence.entity.SeatEntity;
import com.team_tree.urmole.infrastructure.persistence.entity.SeatSectionEntity;
import com.team_tree.urmole.infrastructure.persistence.repository.SeatRepository;
import com.team_tree.urmole.infrastructure.persistence.repository.SeatSectionRepository;
import com.team_tree.urmole.interfaces.dto.request.seat.SeatRequestDTO;
import com.team_tree.urmole.interfaces.dto.request.seat.SeatRowRequestDTO;

import lombok.RequiredArgsConstructor;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class SeatServiceImpl implements SeatService {

    private final SeatRepository seatRepository;
    private final SeatSectionRepository seatSectionRepository;

    @Transactional
    public Seat create(SeatRequestDTO dto) {
        // 좌석 상태 유효성 검사 추가 by khj
        // if
        // (!SeatStatus.values().toString().toLowerCase().contains(dto.getStatus().toLowerCase()))
        // {
        // throw SeatRuntimeException.STATUS_INCORRECT();
        // }

        //좌석 중복 확인
        if (seatRepository.existsBySectionIdAndRowNameAndSeatNumber(
                dto.getSectionId(), dto.getRowName(), dto.getSeatNumber())) {
            throw new RuntimeException("이미 해당 위치에 좌석이 존재합니다.");
        }

        SeatSectionEntity section = seatSectionRepository.findById(dto.getSectionId())
                .orElseThrow(() -> new RuntimeException("해당 섹션을 찾을 수 없습니다."));

        SeatEntity seat = SeatEntity.builder()
                .rowName(dto.getRowName())
                .seatNumber(dto.getSeatNumber())
                .createdAt(LocalDateTime.now())
                .updatedAt(LocalDateTime.now())
                .seatStatus(dto.getStatus())
                .section(section)
                .build();

        SeatEntity seatSaved = seatRepository.save(seat);

        return Seat.fromEntity(seatSaved);
    }

    @Transactional
    public List<Seat> createRowSeats(SeatRowRequestDTO dto) {

        SeatSectionEntity section = seatSectionRepository.findById(dto.getSectionId())
                .orElseThrow(() -> new RuntimeException("해당 섹션을 찾을 수 없습니다."));

        List<SeatEntity> seats = new ArrayList<>();

        for (int i = 1; i <= dto.getSeatCount(); i++) {

            SeatEntity seat = SeatEntity.builder()
                    .rowName(dto.getRowName())
                    .seatNumber(i)
                    .seatStatus(SeatStatus.vacant)
                    .createdAt(LocalDateTime.now())
                    .updatedAt(LocalDateTime.now())
                    .section(section)
                    .build();

            seats.add(seat);
        }

        List<SeatEntity> savedSeats = seatRepository.saveAll(seats);

        return savedSeats
                .stream()
                .map(Seat::fromEntity)
                .toList();
    }

    @Transactional
    public Seat update(Long id, SeatRequestDTO dto) {
        SeatSectionEntity section = seatSectionRepository.findById(dto.getSectionId())
                .orElseThrow(() -> new RuntimeException("해당 섹션을 찾을 수 없습니다."));

        SeatEntity seats = seatRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("해당 섹션을 찾을 수 없습니다."));

        SeatEntity seat = SeatEntity.builder()
                .id(id)
                .rowName(dto.getRowName())
                .seatNumber(dto.getSeatNumber())
                .seatStatus(dto.getStatus())
                .createdAt(seats.getCreatedAt())
                .updatedAt(LocalDateTime.now())
                .section(section)
                .build();

        SeatEntity updateSeat = seatRepository.save(seat);

        return Seat.fromEntity(updateSeat);
    }

    // 좌석 상태 일괄 업데이트 메서드 수정 요청 by khj
    @Transactional
    public List<Seat> updateRowSeats(Long id, SeatRowRequestDTO dto) {

        // List<SeatEntity> seats = seatRepository.findBySectionId(dto.getSectionId());

        // for (SeatEntity seat : seats) {
        // seat.setSeatStatus(null);
        // }

        // List<Seat> responseList = new ArrayList<>();
        // for (SeatEntity s : seats) {
        // responseList.add(Seat.fromEntity(s));
        // }

        // return responseList;

        return null;
    }

    public Seat findById(Long id) {
        SeatEntity seat = seatRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("해당 좌석을 찾을 수 없습니다."));
        return Seat.fromEntity(seat);
    }

    public List<Seat> findAll() {
        return seatRepository.findAll().stream().map(Seat::fromEntity).toList();
    }

    @Transactional
    public void delete(Long id) {
        seatRepository.deleteById(id);
    }

    @Transactional
    public void deleteRowSeats(String rowName, Long sectionId) {
        seatRepository.deleteByRowNameAndSectionId(rowName, sectionId);
    }

    public List<Seat> findBySectionAllSeatId(Long sectionID) {
        List<SeatEntity> seats = seatRepository.findBySectionId(sectionID);
        return seats.stream().map(Seat::fromEntity).toList();
    }
}