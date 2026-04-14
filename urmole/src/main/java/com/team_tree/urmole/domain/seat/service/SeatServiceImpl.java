package com.team_tree.urmole.domain.seat.service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import com.team_tree.urmole.application.service.image.ImageService;
import com.team_tree.urmole.domain.seat.exception.SeatRuntimeException;
import com.team_tree.urmole.domain.seat.model.Seat;
import com.team_tree.urmole.domain.seat.model.SeatStartDirection;
import com.team_tree.urmole.domain.seat.model.SeatType;
import com.team_tree.urmole.domain.seat.model.SeatViewpoint;
import com.team_tree.urmole.domain.seat.service.interfaces.SeatService;
import com.team_tree.urmole.global.error.exception.GlobalRuntimeException;
import com.team_tree.urmole.infrastructure.persistence.entity.ImageEntity;
import com.team_tree.urmole.infrastructure.persistence.entity.SeatEntity;
import com.team_tree.urmole.infrastructure.persistence.entity.SeatSectionEntity;
import com.team_tree.urmole.infrastructure.persistence.entity.SeatViewpointEntity;
import com.team_tree.urmole.infrastructure.persistence.entity.StadiumEntity;
import com.team_tree.urmole.infrastructure.persistence.repository.SeatRepository;
import com.team_tree.urmole.infrastructure.persistence.repository.SeatSectionRepository;
import com.team_tree.urmole.infrastructure.persistence.repository.SeatViewpointRepository;
import com.team_tree.urmole.infrastructure.persistence.repository.StadiumRepository;
import com.team_tree.urmole.interfaces.dto.request.seat.SeatDTO;
import com.team_tree.urmole.interfaces.dto.request.seat.SeatLayoutRequestDTO;
import com.team_tree.urmole.interfaces.dto.response.seat.SeatGridDTO;

import lombok.RequiredArgsConstructor;
import lombok.extern.log4j.Log4j2;

@Log4j2
@Service
@RequiredArgsConstructor
public class SeatServiceImpl implements SeatService {

    private final SeatRepository seatRepository;
    private final SeatSectionRepository seatSectionRepository;
    private final StadiumRepository stadiumRepository;
    private final SeatViewpointRepository seatViewpointRepository;
    private final ImageService imageService;

    @Override
    @Transactional(readOnly = true)
    public List<Seat> findBySectionIdOrderByRowYAscColXAsc(Long sectionId) {
        return seatRepository.findBySectionIdOrderByRowYAscColXAsc(sectionId)
                .stream()
                .map(Seat::fromEntity)
                .toList();
    }

    @Override
    public Seat findById(Long id) {
        SeatEntity seat = seatRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("해당 좌석을 찾을 수 없습니다."));
        return Seat.safeFromEntity(seat);
    }

    @Override
    public List<Seat> findAll() {
        return seatRepository.findAll().stream().map(Seat::safeFromEntity).toList();
    }
    
    @Override
    @Transactional
    public void saveSeats(Long sectionId, SeatLayoutRequestDTO request) {
        try {
            log.info(">>> [SeatService] 저장 시작! SectionId: {}", sectionId);

            if (request == null || request.getRows() == null) {
                throw new RuntimeException("요청 데이터가 유효하지 않습니다.");
            }

            // 1. 구역 정보 로드
            SeatSectionEntity section = seatSectionRepository.findById(sectionId)
                    .orElseThrow(() -> new RuntimeException("해당 구역을 찾을 수 없습니다."));

            // 2. 기존 좌석 삭제
            log.info(">>> [SeatService] 기존 좌석 삭제 중...");
            seatRepository.deleteBySectionId(sectionId);
            seatRepository.flush();

            List<SeatEntity> seatsToSave = new ArrayList<>();

            // 3. 요청 데이터 순회 및 매핑
            for (Map.Entry<String, List<SeatDTO>> entry : request.getRows().entrySet()) {
                String rowName = entry.getKey();
                List<SeatDTO> rowSeats = entry.getValue();
                int rowYValue = (int) rowName.toUpperCase().charAt(0);

                int actualSeatNumber = 1;
                for (int i = 0; i < rowSeats.size(); i++) {
                    SeatDTO dto = rowSeats.get(i);
                    int colX = i + 1;

                    SeatEntity seat = SeatEntity.builder()
                            .section(section)
                            .rowName(rowName)
                            .rowY(rowYValue)
                            .colX(colX)
                            .seatType(dto.getSeatType() != null ? dto.getSeatType() : SeatType.regular)
                            .interruptedSight(false) // SeatDTO에 필드가 없으므로 기본값 설정
                            .build();

                    // 좌석 번호 부여 로직
                    if (seat.getSeatType() == SeatType.regular) {
                        seat.setSeatNumber(actualSeatNumber++);
                    } else {
                        seat.setSeatNumber(null);
                    }

                    seatsToSave.add(seat);
                }
            }

            // 4. 최종 저장
            log.info(">>> [SeatService] {}개 좌석 저장 시도...", seatsToSave.size());
            seatRepository.saveAll(seatsToSave);

            // 5. 구장 수용 인원 업데이트
            updateStadiumCapacity(sectionId);
            log.info(">>> [SeatService] 모든 작업 완료!");

        } catch (Exception e) {
            log.error("!!! [SeatService] 저장 중 치명적 오류 발생 !!!", e);
            throw e;
        }
    }

    @Override
    @Transactional(readOnly = true)
    public List<SeatGridDTO> getSeatAsGrid(Long sectionId) {
        List<SeatEntity> entities = seatRepository.findBySectionIdOrderByRowYAscColXAsc(sectionId);
        List<SeatGridDTO> seatGrids = new ArrayList<>();
        if (entities.isEmpty()) return seatGrids;
        for (SeatEntity entity : entities) {
            Optional<SeatGridDTO> seatGrid = seatGrids.stream()
                    .filter(grid -> grid.getRowName().equals(entity.getRowName()))
                    .findFirst();
            
            Seat seat = Seat.safeFromEntity(entity);
            seat.setViewpoints(entity.getViewpoints().stream().map(SeatViewpoint::fromEntity).toList());

            if (seatGrid.isPresent()) {
                seatGrid.get().addSeat(seat);
            } else {
                SeatGridDTO sg = new SeatGridDTO();
                sg.setRowName(entity.getRowName());
                List<Seat> seatList = new ArrayList<>();
                seatList.add(seat);
                sg.setSeats(seatList);
                seatGrids.add(sg);
            }   
        }

        return seatGrids;
    }

    @Override
    public List<Seat> findBySectionIdAndRowName(Long sectionId, String rowName) {
        return seatRepository.findBySectionIdAndRowNameOrderByRowYAscColXAsc(sectionId, rowName)
                .stream()
                .map(Seat::safeFromEntity)
                .toList();
    }

    @Override
    @Transactional
    public SeatGridDTO createSeatsInRow(Long sectionId, Integer seatCount) {
        SeatSectionEntity section = seatSectionRepository.findById(sectionId)
                .orElseThrow(() -> GlobalRuntimeException.ENTITY_NOT_FOUND());

        List<SeatEntity> seats = seatRepository.findBySectionIdOrderByRowYAscColXAsc(sectionId);

        Optional<String> opMaxRowName = seats.stream()
                .map(SeatEntity::getRowName)
                .max(String::compareTo);
        
        String maxRowName;
        int rowYValue;
        
        if (opMaxRowName.isEmpty()) {
            maxRowName = "A";
            rowYValue = (int) maxRowName.toUpperCase().charAt(0);
        } else {
            rowYValue = (int) opMaxRowName.get().toUpperCase().charAt(0) + 1;
            maxRowName = String.valueOf((char) rowYValue);
        }

        if (rowYValue < 65 || rowYValue > 90) {
            throw SeatRuntimeException.INVALID_ROW_NAME();
        }

        List<SeatEntity> willAddSeats = new ArrayList<>();
        for (int i = 1; i <= seatCount; i++) {
            SeatEntity seat = SeatEntity.builder()
                    .section(section)
                    .rowName(maxRowName)
                    .colX(i)
                    .rowY(rowYValue)
                    .seatType(SeatType.regular)
                    .build();

            willAddSeats.add(seat);
        }

        // 시작 방향에 따라 좌석 번호 매기기
        boolean isRightStart = section.getSeatStartDirection() == SeatStartDirection.RIGHT;
        int seatNumber = 1;

        if (isRightStart) {
            // RIGHT: 오른쪽(colX가 큰 쪽)부터 1번 시작
            for (int i = willAddSeats.size() - 1; i >= 0; i--) {
                willAddSeats.get(i).setSeatNumber(seatNumber++);
            }
        } else {
            // LEFT: 왼쪽(colX가 작은 쪽)부터 1번 시작
            for (int i = 0; i < willAddSeats.size(); i++) {
                willAddSeats.get(i).setSeatNumber(seatNumber++);
            }
        }

        List<SeatEntity> savedSeats = seatRepository.saveAll(willAddSeats);
        updateStadiumCapacity(sectionId);
        return transformDto(savedSeats, maxRowName);
    }

    @Override
    @Transactional
    public SeatGridDTO updateSeatsInRow(Long sectionId, String rowName, Integer seatCount) {
        try {
            SeatSectionEntity section = seatSectionRepository.findById(sectionId)
                    .orElseThrow(() -> GlobalRuntimeException.ENTITY_NOT_FOUND());

            List<SeatEntity> seats = seatRepository.findBySectionIdAndRowNameOrderByRowYAscColXAsc(sectionId, rowName);

            if (seats.size() == seatCount) { return transformDto(seats, rowName); }
            
            if (seats.size() < seatCount) {
                int rowYValue = (int) rowName.toUpperCase().charAt(0);
                List<SeatEntity> willAddSeats = new ArrayList<>();
                for (int i = seats.size() + 1; i <= seatCount; i++) {
                    SeatEntity seat = SeatEntity.builder()
                            .section(section)
                            .rowName(rowName)
                            .colX(i)
                            .rowY(rowYValue)
                            .seatType(SeatType.regular)
                            .build();

                    willAddSeats.add(seat);
                }

                // 새 좌석 저장
                seatRepository.saveAll(willAddSeats);

                // 전체 좌석 다시 조회하여 번호 재매김
                List<SeatEntity> allSeats = seatRepository.findBySectionIdAndRowNameOrderByRowYAscColXAsc(sectionId, rowName);
                boolean isRightStart = section.getSeatStartDirection() == SeatStartDirection.RIGHT;
                int seatNumber = 1;

                if (isRightStart) {
                    for (int i = allSeats.size() - 1; i >= 0; i--) {
                        SeatEntity s = allSeats.get(i);
                        if (s.getSeatType() == SeatType.regular) {
                            s.setSeatNumber(seatNumber++);
                        }
                    }
                } else {
                    for (int i = 0; i < allSeats.size(); i++) {
                        SeatEntity s = allSeats.get(i);
                        if (s.getSeatType() == SeatType.regular) {
                            s.setSeatNumber(seatNumber++);
                        }
                    }
                }

                seatRepository.saveAll(allSeats);
                return transformDto(allSeats, rowName);
            } else if (seats.size() > seatCount) {
                List<SeatEntity> willDeleteSeats = new ArrayList<>();
                int seatTotalCount = seats.size();
                for (int i = seatCount; i < seatTotalCount; i++) {
                    willDeleteSeats.add(seats.removeLast());
                }

                seatRepository.deleteAllInBatch(willDeleteSeats);

                // 삭제 후 남은 좌석들 번호 재매김
                boolean isRightStart = section.getSeatStartDirection() == SeatStartDirection.RIGHT;
                int seatNumber = 1;

                if (isRightStart) {
                    for (int i = seats.size() - 1; i >= 0; i--) {
                        SeatEntity s = seats.get(i);
                        if (s.getSeatType() == SeatType.regular) {
                            s.setSeatNumber(seatNumber++);
                        }
                    }
                } else {
                    for (int i = 0; i < seats.size(); i++) {
                        SeatEntity s = seats.get(i);
                        if (s.getSeatType() == SeatType.regular) {
                            s.setSeatNumber(seatNumber++);
                        }
                    }
                }

                seatRepository.saveAll(seats);
                return transformDto(seats, rowName);
            } else {
                List<SeatEntity> willDeleteSeats = new ArrayList<>();
                int currentSize = seats.size();
                for (int i = currentSize - 1; i >= seatCount; i--) {
                    willDeleteSeats.add(seats.remove(i));
                }
                seatRepository.deleteAllInBatch(willDeleteSeats);
                updateStadiumCapacity(sectionId);
                return transformDto(seats, rowName);
            }
        } catch (Exception e) {
            throw SeatRuntimeException.TRANSACTION_FAILED();
        }
    }

    @Override
    @Transactional
    public void deleteSeatsInRow(Long sectionId, String rowName) {
        try {
            List<SeatEntity> seats = seatRepository.findBySectionIdAndRowNameOrderByRowYAscColXAsc(sectionId, rowName);

            List<String> imageNames = seats.stream()
                    .flatMap(seat -> seat.getViewpoints().stream())
                    .map(vp -> vp.getImage().getStoredName())
                    .toList();

            if (!imageNames.isEmpty()) {
                imageService.delete(imageNames);
            }
            seatRepository.deleteBySectionIdAndRowName(sectionId, rowName);
            updateStadiumCapacity(sectionId);
        } catch (Exception e) {
            throw SeatRuntimeException.TRANSACTION_FAILED();
        }
    }

    @Override
    @Transactional
    public SeatGridDTO updateSeatType(Long seatId, SeatType type) {
        SeatEntity seat = seatRepository.findById(seatId).orElseThrow(() -> GlobalRuntimeException.ENTITY_NOT_FOUND());
        SeatSectionEntity section = seatSectionRepository.findById(seat.getSection().getId())
                .orElseThrow(() -> GlobalRuntimeException.ENTITY_NOT_FOUND());
        List<SeatEntity> seats = seatRepository.findBySectionIdAndRowNameOrderByRowYAscColXAsc(seat.getSection().getId(), seat.getRowName());
        
        if (seat.getSeatType() == type) {
            throw SeatRuntimeException.TRANSACTION_FAILED();
        }

        // 먼저 해당 행의 모든 좌석 번호를 null로 설정 후 flush (중복 방지)
        for (SeatEntity s : seats) {
            s.setSeatNumber(null);
        }
        seatRepository.flush();

        // 타입 변경 적용
        for (SeatEntity s : seats) {
            if (s.getId().equals(seatId)) {
                s.setSeatType(type);
            }
        }

        // 시작 방향에 따라 regular 타입 좌석의 seatNumber를 순차적으로 재계산
        boolean isRightStart = section.getSeatStartDirection() == SeatStartDirection.RIGHT;
        int seatNumber = 1;

        if (isRightStart) {
            for (int i = seats.size() - 1; i >= 0; i--) {
                SeatEntity s = seats.get(i);
                if (s.getSeatType() == SeatType.regular) {
                    s.setSeatNumber(seatNumber++);
                }
            }
        } else {
            for (int i = 0; i < seats.size(); i++) {
                SeatEntity s = seats.get(i);
                if (s.getSeatType() == SeatType.regular) {
                    s.setSeatNumber(seatNumber++);
                }
            }
        }

        List<SeatEntity> savedSeats = seatRepository.saveAll(seats);
        updateStadiumCapacity(seat.getSection().getId());
        return transformDto(savedSeats, seat.getRowName());
    }

    @Override
    @Transactional
    public SeatGridDTO updateSeatsTypes(Long sectionId, String rowName, List<SeatType> type) {
        SeatSectionEntity section = seatSectionRepository.findById(sectionId)
                .orElseThrow(() -> GlobalRuntimeException.ENTITY_NOT_FOUND());
        List<SeatEntity> seats = seatRepository.findBySectionIdAndRowNameOrderByRowYAscColXAsc(sectionId, rowName);

        if (seats.size() != type.size()) {
            throw SeatRuntimeException.TRANSACTION_FAILED();
        }

        for (SeatEntity s : seats) {
            s.setSeatNumber(null);
        }
        seatRepository.flush();

        // 타입 변경 적용
        for (int i = 0; i < seats.size(); i++) {
            SeatEntity s = seats.get(i);
            s.setSeatType(type.get(i));
        }

        // 시작 방향에 따라 regular 타입 좌석의 seatNumber를 순차적으로 재계산
        boolean isRightStart = section.getSeatStartDirection() == SeatStartDirection.RIGHT;
        int seatNumber = 1;

        if (isRightStart) {
            for (int i = seats.size() - 1; i >= 0; i--) {
                SeatEntity s = seats.get(i);
                if (s.getSeatType() == SeatType.regular) {
                    s.setSeatNumber(seatNumber++);
                }
            }
        } else {
            for (int i = 0; i < seats.size(); i++) {
                SeatEntity s = seats.get(i);
                if (s.getSeatType() == SeatType.regular) {
                    s.setSeatNumber(seatNumber++);
                }
            }
        }

        List<SeatEntity> savedSeats = seatRepository.saveAll(seats);
        updateStadiumCapacity(sectionId);
        return transformDto(savedSeats, rowName);
    }

    @Override
    @Transactional
    public Seat addSeatViewpoints(Long seatId, List<MultipartFile> files) {
        SeatEntity seat = seatRepository.findByIdWithViewpoints(seatId).orElseThrow(() -> GlobalRuntimeException.ENTITY_NOT_FOUND());
        if (files == null || files.isEmpty()) {
            throw GlobalRuntimeException.NO_FILES();
        }

        if (seat.getSeatType() != SeatType.regular) {
            throw SeatRuntimeException.NOT_REGULAR_SEAT();
        }

        List<ImageEntity> images = imageService.save(files);
        LocalDateTime now = LocalDateTime.now();
        List<SeatViewpointEntity> viewpoints = new ArrayList<>();
        for (ImageEntity image : images) {
            SeatViewpointEntity viewpoint = SeatViewpointEntity.builder()
                    .image(image)
                    .seat(seat)
                    .createdAt(now)
                    .updatedAt(now)
                    .build();

            viewpoints.add(viewpoint);
        }

        seatViewpointRepository.saveAll(viewpoints);
        return Seat.fromEntity(seat);
    }

    @Override
    @Transactional(readOnly = true)
    public Seat getSeatViewpoints(Long seatId) {
        SeatEntity seat = seatRepository.findByIdWithViewpoints(seatId).orElseThrow(() -> GlobalRuntimeException.ENTITY_NOT_FOUND());
        return Seat.fromEntity(seat);
    }

    @Override
    @Transactional
    public void removeSeatViewpoints(Long seatId, List<Long> viewpointIds) {
        SeatEntity seat = seatRepository
                .findByIdWithViewpoints(seatId)
                .orElseThrow(() -> GlobalRuntimeException.ENTITY_NOT_FOUND());

        List<SeatViewpointEntity> vps = seat
                .getViewpoints()
                .stream()
                .filter(vp -> viewpointIds.contains(vp.getId()))
                .toList();
        
        if (vps.isEmpty()) { throw GlobalRuntimeException.EMPTY_LIST(); }
        
        try {
            imageService.delete(vps.stream().map(vp -> vp.getImage().getStoredName()).toList());
            seatViewpointRepository.deleteAllInBatch(vps);
        } catch (Exception e) {
            throw SeatRuntimeException.TRANSACTION_FAILED();
        }
    }

    @Override
    @Transactional
    public void delete(Long id) {
        SeatEntity seat = seatRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("해당 좌석을 찾을 수 없습니다."));
        Long sectionId = seat.getSection().getId();

        seatRepository.delete(seat);
        updateStadiumCapacity(sectionId);
    }

    private void updateStadiumCapacity(Long sectionId) {
        SeatSectionEntity section = seatSectionRepository.findById(sectionId)
                .orElseThrow(() -> new RuntimeException("구역을 찾을 수 없습니다."));
        Long stadiumId = section.getStadium().getId();

        long totalCapacity = seatRepository.countByStadiumIdAndSeatType(stadiumId, SeatType.regular);

        StadiumEntity stadium = stadiumRepository.findById(stadiumId)
                .orElseThrow(() -> new RuntimeException("구장을 찾을 수 없습니다."));
        stadium.setTotalSeats((int) totalCapacity);
        stadiumRepository.save(stadium);
    }

    private SeatGridDTO transformDto(List<SeatEntity> seatEntities, String rowName) {
        List<Seat> result = seatEntities.stream().map(Seat::safeFromEntity).toList();
        return SeatGridDTO.builder()
                .rowName(rowName)
                .seats(result)
                .build();
    }
}
