package com.team_tree.urmole.domain.seat.service;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.team_tree.urmole.domain.seat.model.Seat;
import com.team_tree.urmole.domain.seat.model.SeatType;
import com.team_tree.urmole.domain.seat.service.interfaces.SeatService;
import com.team_tree.urmole.infrastructure.persistence.entity.SeatEntity;
import com.team_tree.urmole.infrastructure.persistence.entity.SeatSectionEntity;
import com.team_tree.urmole.infrastructure.persistence.entity.StadiumEntity;
import com.team_tree.urmole.infrastructure.persistence.entity.StadiumViewpointEntity;
import com.team_tree.urmole.infrastructure.persistence.repository.SeatRepository;
import com.team_tree.urmole.infrastructure.persistence.repository.SeatSectionRepository;
import com.team_tree.urmole.infrastructure.persistence.repository.StadiumRepository;
import com.team_tree.urmole.infrastructure.persistence.repository.StadiumViewpointRepository;
import com.team_tree.urmole.interfaces.dto.request.seat.SeatDTO;
import com.team_tree.urmole.interfaces.dto.request.seat.SeatLayoutRequestDTO;

import lombok.RequiredArgsConstructor;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class SeatServiceImpl implements SeatService {

    private final SeatRepository seatRepository;
    private final SeatSectionRepository seatSectionRepository;
    private final StadiumRepository stadiumRepository;
    private final StadiumViewpointRepository stadiumViewpointRepository;

    public List<Seat> findBySectionIdOrderByRowYAscColXAsc(Long sectionId) {

        return seatRepository.findBySectionIdOrderByRowYAscColXAsc(sectionId)
                .stream()
                .map(Seat::fromEntity)
                .toList();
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
                throw new RuntimeException("요청 데이터가 유효하지 않습니다.");
            }

            // 1. 구역 정보 로드
            SeatSectionEntity section = seatSectionRepository.findById(sectionId)
                    .orElseThrow(() -> new RuntimeException("해당 구역을 찾을 수 없습니다."));

            // 2. 기존 좌석 데이터를 Map으로 관리 (성능 및 비교를 위해 rowName_colX를 키로 사용)
            List<SeatEntity> existingSeats = seatRepository.findBySectionId(sectionId);
            Map<String, SeatEntity> seatMap = existingSeats.stream()
                    .collect(Collectors.toMap(
                            s -> s.getRowName() + "_" + s.getColX(),
                            s -> s));

            List<SeatEntity> seatsToSave = new ArrayList<>();
            List<StadiumViewpointEntity> viewpointsToSave = new ArrayList<>();

            // 3. 요청 데이터 순회 및 매핑
            for (Map.Entry<String, List<SeatDTO>> entry : request.getRows().entrySet()) {
                String rowName = entry.getKey();
                List<SeatDTO> rowSeats = entry.getValue();
                int rowYValue = (int) rowName.toUpperCase().charAt(0);

                int actualSeatNumber = 1;
                for (int i = 0; i < rowSeats.size(); i++) {
                    SeatDTO dto = rowSeats.get(i);
                    int colX = i + 1;
                    String key = rowName + "_" + colX;

                    // [중요] 기존 좌석이 있으면 재사용, 없으면 새로 생성
                    SeatEntity seat = seatMap.getOrDefault(key, new SeatEntity());

                    // 필드 업데이트 (Dirty Checking 활용)
                    seat.setSection(section);
                    seat.setRowName(rowName);
                    seat.setRowY(rowYValue);
                    seat.setColX(colX);
                    seat.setSeatType(dto.getSeatType());
                    seat.setHasViewpoint(dto.getViewImage() != null && !dto.getViewImage().isEmpty());
                    seat.setObstructed(dto.isObstructed());

                    // 좌석 번호 부여 로직
                    if (dto.getSeatType() == SeatType.regular) {
                        seat.setSeatNumber(actualSeatNumber++);
                    } else {
                        seat.setSeatNumber(null);
                    }

                    seatsToSave.add(seat);

                    // 시야 사진 처리 (Viewpoint)
                    if (dto.getViewImage() != null && !dto.getViewImage().isEmpty()) {
                        // 기존 시야 데이터가 있다면 업데이트, 없다면 생성 (간단하게 구현 시 매번 갱신)
                        StadiumViewpointEntity viewpoint = seat.getViewpoint();
                        if (viewpoint == null) {
                            viewpoint = new StadiumViewpointEntity();
                            viewpoint.setSeat(seat);
                        }
                        viewpoint.setImage_url(dto.getViewImage());
                        viewpointsToSave.add(viewpoint);
                    }
                }
            }

            // 4. 삭제 로직 처리 (선택 사항)
            // 요청 데이터에 없는 기존 좌석이 DB에 남아있다면 삭제해야 하는 경우
            Set<String> requestKeys = new HashSet<>();
            for (String rowName : request.getRows().keySet()) {
                for (int i = 1; i <= request.getRows().get(rowName).size(); i++) {
                    requestKeys.add(rowName + "_" + i);
                }
            }

            List<SeatEntity> seatsToDelete = existingSeats.stream()
                    .filter(s -> !requestKeys.contains(s.getRowName() + "_" + s.getColX()))
                    .collect(Collectors.toList());

            if (!seatsToDelete.isEmpty()) {
                System.out.println(">>> [SeatService] 제외된 좌석 " + seatsToDelete.size() + "개 삭제 중...");
                seatRepository.deleteAll(seatsToDelete);
            }

            // 5. 최종 저장 및 플러시
            System.out.println(">>> [SeatService] " + seatsToSave.size() + "개 좌석 상태 업데이트/저장 시도...");
            seatRepository.saveAll(seatsToSave);

            if (!viewpointsToSave.isEmpty()) {
                stadiumViewpointRepository.saveAll(viewpointsToSave);
            }

            // 6. 구장 수용 인원 업데이트
            updateStadiumCapacity(sectionId);
            System.out.println(">>> [SeatService] 모든 작업 완료!");

        } catch (Exception e) {
            System.err.println("!!! [SeatService] 저장 중 치명적 오류 발생 !!!");
            e.printStackTrace();
            throw e;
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