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
import com.team_tree.urmole.domain.seat.model.SeatType;
import com.team_tree.urmole.domain.seat.model.SeatViewpoint;
import com.team_tree.urmole.domain.seat.service.interfaces.SeatService;
import com.team_tree.urmole.global.error.exception.GlobalRuntimeException;
import com.team_tree.urmole.infrastructure.persistence.entity.ImageEntity;
import com.team_tree.urmole.infrastructure.persistence.entity.SeatEntity;
import com.team_tree.urmole.infrastructure.persistence.entity.SeatSectionEntity;
import com.team_tree.urmole.infrastructure.persistence.entity.SeatViewpointEntity;
import com.team_tree.urmole.infrastructure.persistence.entity.StadiumEntity;
import com.team_tree.urmole.infrastructure.persistence.entity.StadiumViewpointEntity;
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
                .map(Seat::safeFromEntity)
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
            System.out.println(">>> [SeatService] 저장 시작! SectionId: " + sectionId);

            if (request == null || request.getRows() == null) {
                throw new RuntimeException("요청 데이터가 유효하지 않습니다.");
            }

            // 1. 구역 정보 로드
            SeatSectionEntity section = seatSectionRepository.findById(sectionId)
                    .orElseThrow(() -> new RuntimeException("해당 구역을 찾을 수 없습니다."));

            // 2. 기존 좌석 삭제
            System.out.println(">>> [SeatService] 기존 좌석 삭제 중...");
            seatRepository.deleteBySectionId(sectionId);

            // 삭제 쿼리 즉시 실행 (Hibernate flush)
            seatRepository.flush();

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

                    SeatEntity seat = SeatEntity.builder()
                            .section(section)
                            .rowName(rowName)
                            .rowY(rowYValue)
                            .colX(i + 1)
                            .seatType(SeatType.regular)
                            .build();

                    // 필드 업데이트 (Dirty Checking 활용)
                    seat.setSection(section);
                    seat.setRowName(rowName);
                    seat.setRowY(rowYValue);
                    seat.setColX(colX);
                    seat.setSeatType(dto.getSeatType());

                    // 좌석 번호 부여 로직
                    if (dto.getSeatType() == SeatType.regular) {
                        seat.setSeatNumber(actualSeatNumber++);
                    } else {
                        seat.setSeatNumber(null);
                    }

                    seatsToSave.add(seat);

                    // 시야 사진 처리 (Viewpoint)
                    if (dto.getFile() != null && !dto.getFile().isEmpty()) {
                        // 기존 시야 데이터가 있다면 업데이트, 없다면 생성 (간단하게 구현 시 매번 갱신)
                        StadiumViewpointEntity viewpoint = seat.getViewpoint();
                        if (viewpoint == null) {
                            viewpoint = new StadiumViewpointEntity();
                            viewpoint.setSeat(seat);
                        }
                        // viewpoint.setImage_url(dto.getFile());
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

            List<SeatEntity> existingSeats = seatRepository.findBySectionIdOrderByRowYAscColXAsc(sectionId);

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

            // if (!viewpointsToSave.isEmpty()) {
            //     stadiumViewpointRepository.saveAll(viewpointsToSave);
            // }

            // 6. 구장 수용 인원 업데이트
            updateStadiumCapacity(sectionId);
            System.out.println(">>> [SeatService] 모든 작업 완료!");

        } catch (Exception e) {
            System.err.println("!!! [SeatService] 저장 중 치명적 오류 발생 !!!");
            e.printStackTrace();
            throw e;
        }
    }

    //////////////////////////////////
    ///        new Functions       ///
    //////////////////////////////////
    
    @Override
    @Transactional(readOnly = true)
    public List<SeatGridDTO> getSeatAsGrid(Long sectionId) {
        List<SeatEntity> entities = seatRepository.findBySectionIdOrderByRowYAscColXAsc(sectionId);
        List<SeatGridDTO> seatGrids = new ArrayList<>();
        if (entities.isEmpty()) return seatGrids;

        
        for (SeatEntity entity : entities) {
            Optional<SeatGridDTO> seatGrid = seatGrids.stream().filter(grid -> grid.getRowName().equals(entity.getRowName())).findFirst();
            if (seatGrid.isPresent()) {
                SeatGridDTO sg = seatGrid.get();
                Seat seat = Seat.safeFromEntity(entity);
                seat.setViewpoints(entity.getViewpoints().stream().map(SeatViewpoint::fromEntity).toList());
                sg.addSeat(seat);
            } else {
                SeatGridDTO sg = new SeatGridDTO();
                sg.setRowName(entity.getRowName());

                Seat seat = Seat.safeFromEntity(entity);
                seat.setViewpoints(entity.getViewpoints().stream().map(SeatViewpoint::fromEntity).toList());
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

        // rowName이 가장 큰 문자열 찾기 (사전순)
        Optional<String> opMaxRowName = seats.stream()
                .map(SeatEntity::getRowName)
                .max(String::compareTo);
        
        String maxRowName;

        // 아스키코드를 활용하여 다음 rowName 계산 (A-Z)
        int rowYValue;
        
        if (opMaxRowName.isEmpty()) {
            maxRowName = "A";
            rowYValue = (int) maxRowName.toUpperCase().charAt(0);
        } else {
            rowYValue = (int) opMaxRowName.get().toUpperCase().charAt(0) + 1;
            maxRowName = String.valueOf((char) rowYValue);
        }

        // A부터 Z에 속하지 않다면 예외 처리
        if (rowYValue < 65 || rowYValue > 90) {
            throw SeatRuntimeException.INVALID_ROW_NAME();
        }

        List<SeatEntity> willAddSeats = new ArrayList<>();
        for (int i = 1; i <= seatCount; i++) {
            SeatEntity seat = SeatEntity.builder()
                    .section(section)
                    .rowName(maxRowName)
                    .colX(i)
                    .seatNumber(i)
                    .rowY(rowYValue)
                    .seatType(SeatType.regular)
                    .build();

            willAddSeats.add(seat);
        }

        List<SeatEntity> savedSeats = seatRepository.saveAll(willAddSeats);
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
                            .seatNumber(i)
                            .rowY(rowYValue)
                            .seatType(SeatType.regular)
                            .build();

                    willAddSeats.add(seat);
                }
                
                List<SeatEntity> entity = seatRepository.saveAll(willAddSeats);

                return transformDto(entity, rowName);
            } else if (seats.size() > seatCount) {
                List<SeatEntity> willDeleteSeats = new ArrayList<>();
                int seatTotalCount = seats.size();
                for (int i = seatCount; i < seatTotalCount; i++) {
                    willDeleteSeats.add(seats.removeLast());
                }
                
                seatRepository.deleteAllInBatch(willDeleteSeats);

                return transformDto(seats, rowName);
            } else {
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

            // 삭제할 좌석의 이미지 파일명 수집
            List<String> imageNames = seats.stream()
                    .filter(seat -> seat.getSeatType() == SeatType.regular)
                    .flatMap(seat -> seat.getViewpoints().stream())
                    .map(vp -> vp.getImage().getStoredName())
                    .toList();

            imageService.delete(imageNames);
            seatRepository.deleteBySectionIdAndRowName(sectionId, rowName);
        } catch (Exception e) {
            throw SeatRuntimeException.TRANSACTION_FAILED();
        }
    }

    /**
     * 
     */
    @Override
    @Transactional
    public SeatGridDTO updateSeatType(Long seatId, SeatType type) {
        SeatEntity seat = seatRepository.findById(seatId).orElseThrow(() -> GlobalRuntimeException.ENTITY_NOT_FOUND());
        List<SeatEntity> seats = seatRepository.findBySectionIdAndRowNameOrderByRowYAscColXAsc(seat.getSection().getId(), seat.getRowName());
        // 같은 타입일 때
        if (seat.getSeatType() == type) {
            throw SeatRuntimeException.TRANSACTION_FAILED();
        }

        // 좌석 타입과 인 풋타입 regular에 속하지 않을 때
        // if (type != SeatType.regular && seat.getSeatType() != SeatType.regular) {
        //     log.info("좌석 타입과 인풋 타입 regular가 아니라서 좌석 넘버를 수정하지 않습니다.");
        //     seat.setSeatType(type);
        //     seatRepository.save(seat);
        // }

        // 먼저 해당 행의 모든 좌석 번호를 null로 설정 후 flush (중복 방지)
        for (SeatEntity s : seats) {
            s.setSeatNumber(null);
        }
        seatRepository.flush();

        // 타입 변경 적용 및 regular 타입 좌석의 seatNumber를 순차적으로 재계산
        int seatNumber = 1;
        for (SeatEntity s : seats) {
            if (seat.equals(s)) {
                s.setSeatType(type);
            }

            if (s.getSeatType() == SeatType.regular) {
                s.setSeatNumber(seatNumber++);
            }
        }

        // 모든 수정된 좌석 저장
        List<SeatEntity> savedSeats = seatRepository.saveAll(seats);
        return transformDto(savedSeats, seat.getRowName());
    }

    @Override
    @Transactional
    public SeatGridDTO updateSeatsTypes(Long sectionId, String rowName, List<SeatType> type) {
        List<SeatEntity> seats = seatRepository.findBySectionIdAndRowNameOrderByRowYAscColXAsc(sectionId, rowName);

        // 좌석 수와 타입 리스트 크기 불일치 시 예외 처리
        if (seats.size() != type.size()) {
            throw SeatRuntimeException.TRANSACTION_FAILED();
        }

        // 모든 좌석 번호를 null로 설정 후 flush (중복 방지)
        for (SeatEntity s : seats) {
            s.setSeatNumber(null);
        }
        seatRepository.flush();

        // 타입 변경 적용 및 regular 타입 좌석의 seatNumber를 순차적으로 재계산
        int seatNumber = 1;
        for (int i = 0; i < seats.size(); i++) {
            SeatEntity s = seats.get(i);
            s.setSeatType(type.get(i));

            if (s.getSeatType() == SeatType.regular) {
                s.setSeatNumber(seatNumber++);
            }
        }

        List<SeatEntity> savedSeats = seatRepository.saveAll(seats);
        return transformDto(savedSeats, rowName);
    }

    @Override
    @Transactional
    public Seat addSeatViewpoints(Long seatId, List<MultipartFile> files) {
        SeatEntity seat = seatRepository.findByIdWithViewpoints(seatId).orElseThrow(() -> GlobalRuntimeException.ENTITY_NOT_FOUND());
        if (files.isEmpty()) {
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
        Seat result = Seat.fromEntity(seat);
        result.setViewpoints(viewpoints.stream().map(SeatViewpoint::fromEntity).toList());
        return result;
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
        // List<SeatViewpointEntity> viewpoints = seatViewpointRepository.findAllById(viewpointIds);
        if (vps.isEmpty()) { throw GlobalRuntimeException.EMPTY_LIST(); }
        
        try {
            
            imageService.delete(vps.stream().map(vp -> vp.getImage().getStoredName()).toList());
            seatViewpointRepository.deleteAllInBatch(vps);
            
            // imageService.delete(viewpoints.stream().map(vp -> vp.getImage().getStoredName()).toList());
            // seat.removeViewpoints(viewpoints);
            // seatRepository.save(seat);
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

    private SeatGridDTO transformDto(List<SeatEntity> seatEntities, String rowName) {
        List<Seat> result = seatEntities.stream().map(Seat::safeFromEntity).toList();
        return SeatGridDTO.builder()
                .rowName(rowName)
                .seats(result)
                .build();
    }

}