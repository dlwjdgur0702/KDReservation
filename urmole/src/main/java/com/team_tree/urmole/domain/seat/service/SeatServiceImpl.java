package com.team_tree.urmole.domain.seat.service;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.team_tree.urmole.domain.seat.exception.SeatRuntimeException;
import com.team_tree.urmole.domain.seat.model.Seat;
import com.team_tree.urmole.domain.seat.model.SeatStatus;
import com.team_tree.urmole.domain.seat.model.SeatType;
import com.team_tree.urmole.domain.seat.service.interfaces.SeatService;
import com.team_tree.urmole.infrastructure.persistence.entity.SeatEntity;
import com.team_tree.urmole.infrastructure.persistence.entity.SeatSectionEntity;
import com.team_tree.urmole.infrastructure.persistence.repository.SeatRepository;
import com.team_tree.urmole.infrastructure.persistence.repository.SeatSectionRepository;
import com.team_tree.urmole.interfaces.dto.request.seat.SeatCreateRequestDTO;
import com.team_tree.urmole.interfaces.dto.request.seat.SeatLayoutUpdateDTO;

import lombok.RequiredArgsConstructor;
import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class SeatServiceImpl implements SeatService {

    private final SeatRepository seatRepository;
    private final SeatSectionRepository seatSectionRepository;

    @Transactional
    public List<Seat> createSeatsByRow(SeatCreateRequestDTO request) {

        SeatSectionEntity section = seatSectionRepository.findById(request.getSectionId())
                .orElseThrow(() -> new RuntimeException("해당 구역을 찾을 수 없습니다."));

        Integer lastRowY = seatRepository.findMaxRowYBySectionId(request.getSectionId());
        int nextRowY = (lastRowY == null) ? 1 : lastRowY + 1;

        List<SeatEntity> seatList = new ArrayList<>();

        for (int i = 1; i <= request.getSeatCount(); i++) {

            SeatEntity seat = SeatEntity.builder()
                    .section(section)
                    .rowName(request.getRowName())
                    .rowY(nextRowY)
                    .colX(i)
                    .build();

            seatList.add(seat);
        }

        int actualNumber = 1;

        for (SeatEntity seat : seatList) {
            if (request.getAislePositions() != null && request.getAislePositions().contains(seat.getColX())) {

                seat.setSeatType(SeatType.aisle);
                seat.setSeatNumber(null);
            } else {
                seat.setSeatType(SeatType.regular);
                seat.setSeatNumber(actualNumber++);
            }
        }

        List<SeatEntity> saved = seatRepository.saveAll(seatList);

        return saved.stream()
                .map(Seat::fromEntity)
                .toList();

    }

    @Transactional
    public List<Seat> updateLayout(SeatLayoutUpdateDTO request) {

        for (SeatLayoutUpdateDTO.SeatUnitInfo unit : request.getSeats()) {
            SeatEntity seat = seatRepository.findById(unit.getSeatId())
                    .orElseThrow(() -> new RuntimeException("좌석 없음: " + unit.getSeatId()));
            seat.setSeatType(unit.getSeatType());
        }

        // 2. 해당 줄의 전체 좌석을 가져와서 번호 재부여 (정혁 님 아이디어)
        List<SeatEntity> allInRow = seatRepository.findBySectionIdAndRowNameOrderByColXAsc(
                request.getSectionId(), request.getRowName());

        int currentNum = 1;
        for (SeatEntity seat : allInRow) {
            if (seat.getSeatType() == SeatType.regular) {
                seat.setSeatNumber(currentNum++);
            } else {
                seat.setSeatNumber(null);
            }
        }

        // 3. 변경된 리스트를 도메인으로 변환해서 반환
        return allInRow.stream()
                .map(Seat::fromEntity)
                .toList();

    }

    public List<SeatEntity> findBySectionIdOrderByRowYAscColXAsc(Long sectionId){

        return seatRepository.findBySectionIdOrderByRowYAscColXAsc(sectionId);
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

}