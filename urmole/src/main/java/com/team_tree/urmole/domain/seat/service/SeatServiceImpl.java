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
import com.team_tree.urmole.infrastructure.persistence.entity.StadiumEntity;
import com.team_tree.urmole.infrastructure.persistence.repository.SeatRepository;
import com.team_tree.urmole.infrastructure.persistence.repository.SeatSectionRepository;
import com.team_tree.urmole.infrastructure.persistence.repository.StadiumRepository;
import com.team_tree.urmole.interfaces.dto.request.seat.SeatCreateRequestDTO;
import com.team_tree.urmole.interfaces.dto.request.seat.SeatDTO;
import com.team_tree.urmole.interfaces.dto.request.seat.SeatLayoutRequestDTO;
import com.team_tree.urmole.interfaces.dto.request.seat.SeatLayoutUpdateDTO;

import lombok.RequiredArgsConstructor;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class SeatServiceImpl implements SeatService {

    private final SeatRepository seatRepository;
    private final SeatSectionRepository seatSectionRepository;
    private final StadiumRepository stadiumRepository;

    // @Transactional
    // public List<Seat> createSeatsByRow(SeatCreateRequestDTO request) {

    // SeatSectionEntity section =
    // seatSectionRepository.findById(request.getSectionId())
    // .orElseThrow(() -> new RuntimeException("해당 구역을 찾을 수 없습니다."));

    // int rowYValue = (int) request.getRowName().toUpperCase().charAt(0);

    // List<SeatEntity> seatList = new ArrayList<>();

    // for (int i = 1; i <= request.getSeatCount(); i++) {

    // SeatEntity seat = SeatEntity.builder()
    // .section(section)
    // .rowName(request.getRowName())
    // .rowY(rowYValue)
    // .colX(i)
    // .build();

    // seatList.add(seat);
    // }

    // int actualNumber = 1;

    // for (SeatEntity seat : seatList) {
    // if (request.getAislePositions() != null &&
    // request.getAislePositions().contains(seat.getColX())) {

    // seat.setSeatType(SeatType.aisle);
    // seat.setSeatNumber(null);
    // } else {
    // seat.setSeatType(SeatType.regular);
    // seat.setSeatNumber(actualNumber++);
    // }
    // }

    // List<SeatEntity> saved = seatRepository.saveAll(seatList);

    // updateStadiumCapacity(request.getSectionId());

    // return saved.stream()
    // .map(Seat::fromEntity)
    // .toList();

    // }

    // @Transactional
    // public List<Seat> updateLayout(SeatLayoutUpdateDTO request) {

    // for (SeatLayoutUpdateDTO.SeatUnitInfo unit : request.getSeats()) {
    // SeatEntity seat = seatRepository.findById(unit.getSeatId())
    // .orElseThrow(() -> new RuntimeException("좌석 없음: " + unit.getSeatId()));
    // seat.setSeatType(unit.getSeatType());
    // }

    // List<SeatEntity> allInSection =
    // seatRepository.findBySectionIdOrderByRowYAscColXAsc(request.getSectionId());

    // List<SeatEntity> rowSeats = allInSection.stream()
    // .filter(s -> s.getRowName().equals(request.getRowName()))
    // .toList();

    // int currentNum = 1;
    // for (SeatEntity seat : rowSeats) {
    // if (seat.getSeatType() == SeatType.regular) {
    // seat.setSeatNumber(currentNum++);
    // } else {
    // seat.setSeatNumber(null);
    // }
    // }

    // updateStadiumCapacity(request.getSectionId());

    // return rowSeats.stream()
    // .map(Seat::fromEntity)
    // .toList();

    // }

    public List<SeatEntity> findBySectionIdOrderByRowYAscColXAsc(Long sectionId) {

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

    @Override
    @Transactional
    public void saveSeats(Long sectionId, SeatLayoutRequestDTO request) {
        try {
            System.out.println(">>> [SeatService] 저장 시작! SectionId: " + sectionId);
            
            if (request == null || request.getRows() == null) {
                System.err.println(">>> [SeatService] 요청 데이터가 비어있습니다!");
                throw new RuntimeException("요청 데이터가 유효하지 않습니다.");
            }

            // 1. 구역 확인
            SeatSectionEntity section = seatSectionRepository.findById(sectionId)
                    .orElseThrow(() -> new RuntimeException("해당 구역을 찾을 수 없습니다."));

            // 2. 기존 좌석 삭제
            System.out.println(">>> [SeatService] 기존 좌석 삭제 중...");
            seatRepository.deleteBySectionId(sectionId);
            // 삭제 쿼리 즉시 실행 (Hibernate flush)
            seatRepository.flush();

            // 3. 새 좌석 생성
            List<SeatEntity> newSeats = new ArrayList<>();
            System.out.println(">>> [SeatService] 새 좌석 데이터 생성 중...");

            for (Map.Entry<String, List<SeatDTO>> entry : request.getRows().entrySet()) {
                String rowName = entry.getKey();
                List<SeatDTO> rowSeats = entry.getValue();
                int rowYValue = (int) rowName.toUpperCase().charAt(0);

                int actualSeatNumber = 1;
                for (int i = 0; i < rowSeats.size(); i++) {
                    SeatDTO dto = rowSeats.get(i);

                    SeatEntity seat = SeatEntity.builder()
                            .section(section)
                            .rowName(rowName)
                            .rowY(rowYValue)
                            .colX(i + 1)
                            .seatType(dto.isActive() ? SeatType.regular : SeatType.aisle)
                            .hasViewpoint(dto.getViewImage() != null)
                            .build();

                    if (dto.isActive()) {
                        seat.setSeatNumber(actualSeatNumber++);
                    } else {
                        seat.setSeatNumber(null);
                    }

                    newSeats.add(seat);
                }
            }

            System.out.println(">>> [SeatService] " + newSeats.size() + "개 좌석 DB 저장 시도...");
            seatRepository.saveAllAndFlush(newSeats);

            // 4. 구장 수용 인원 업데이트
            System.out.println(">>> [SeatService] 구장 수용 인원 업데이트 중...");
            updateStadiumCapacity(sectionId);
            System.out.println(">>> [SeatService] 저장 완료!");
        } catch (Exception e) {
            System.err.println("!!! [SeatService] 저장 중 치명적 오류 발생 !!!");
            e.printStackTrace(); // 콘솔에 상세한 에러 원인 출력
            throw e; // 트랜잭션 롤백을 위해 다시 던짐
        }
    }

    @Transactional
    public void delete(Long id) {
        SeatEntity seat = seatRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("해당 좌석을 찾을 수 없습니다."));
        Long sectionId = seat.getSection().getId();

        // 2. 삭제 진행
        seatRepository.delete(seat);

        // 3. 구장 총 좌석 수 업데이트
        updateStadiumCapacity(sectionId);
    }

    // @Transactional
    // public void deleteRowSeats(String rowName, Long sectionId) {
    // seatRepository.deleteByRowNameAndSectionId(rowName, sectionId);

    // updateStadiumCapacity(sectionId);
    // }

    private void updateStadiumCapacity(Long sectionId) {
        // 1. 구역 정보로 구장 ID 찾기
        SeatSectionEntity section = seatSectionRepository.findById(sectionId)
                .orElseThrow(() -> new RuntimeException("구역을 찾을 수 없습니다."));
        Long stadiumId = section.getStadium().getId();

        // 2. 해당 구장의 '일반 좌석' 총 개수 계산 [cite: 2026-03-23]
        long totalCapacity = seatRepository.countByStadiumIdAndSeatType(stadiumId, SeatType.regular);

        // 3. Stadium 엔티티 업데이트 (dirty checking 활용)
        StadiumEntity stadium = stadiumRepository.findById(stadiumId)
                .orElseThrow(() -> new RuntimeException("구장을 찾을 수 없습니다."));
        stadium.setTotalSeats((int) totalCapacity);

        // 명시적으로 save를 호출해줘도 좋고, Transactional 안이라서 자동으로 반영될 거야.
        stadiumRepository.save(stadium);
    }

}