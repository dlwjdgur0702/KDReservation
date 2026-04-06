package com.team_tree.urmole.interfaces.rest.seat;

import java.util.List;
import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.team_tree.urmole.domain.seat.model.Seat;
import com.team_tree.urmole.domain.seat.model.SeatType;
import com.team_tree.urmole.domain.seat.service.interfaces.SeatService;
import com.team_tree.urmole.interfaces.dto.response.seat.SeatGridDTO;

import lombok.RequiredArgsConstructor;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/seats")
public class SeatController {

    private final SeatService seatService;

    @PostMapping("/section/{sectionId}/count/{seatCount}")
    public ResponseEntity<SeatGridDTO> createSeatsInRow(@PathVariable("sectionId") Long sectionId, @PathVariable("seatCount") Integer seatCount){
        SeatGridDTO result = seatService.createSeatsInRow(sectionId, seatCount);
        return ResponseEntity.ok(result);
    }
    
    @PutMapping("/section/{sectionId}/count/{seatCount}")
    public ResponseEntity<SeatGridDTO> updateSeatsInRow(@PathVariable("sectionId") Long sectionId, @PathVariable("seatCount") Integer seatCount, @RequestParam("rowName") String rowName) {
        SeatGridDTO result = seatService.updateSeatsInRow(sectionId, rowName, seatCount);
        return ResponseEntity.ok(result);
    }

    // 특정 구역 좌석 전체 조회 (그리드/배치도 출력용)
    @GetMapping("/section/{sectionId}")
    public ResponseEntity<List<Seat>> getSeatsBySection(@PathVariable("sectionId") Long sectionId) {
        List<Seat> seats = seatService.findBySectionIdOrderByRowYAscColXAsc(sectionId);
        return ResponseEntity.ok(seats);
    }

    @GetMapping("/section/{sectionId}/grid")
    public ResponseEntity<List<SeatGridDTO>> getSeatAsGrid(@PathVariable("sectionId") Long sectionId) {
        return ResponseEntity.ok(seatService.getSeatAsGrid(sectionId));
    }
    

    @GetMapping("/section/{sectionId}/row/{rowName}")
    public ResponseEntity<List<Seat>> findBySectionIdAndRowName(@PathVariable("sectionId") Long sectionId, @PathVariable("rowName") String rowName) {
        return ResponseEntity.ok(seatService.findBySectionIdAndRowName(sectionId, rowName));
    }
    

    @DeleteMapping("/section/{sectionId}")
    public ResponseEntity<?> deleteSeatsInRow(@PathVariable("sectionId") Long sectionId, @RequestParam("rowName") String rowName) {
        seatService.deleteSeatsInRow(sectionId, rowName);
        return ResponseEntity.ok(Map.of("result", "success"));
    }

    @PutMapping("/{seatId}")
    public ResponseEntity<SeatGridDTO> updateSeatType(@PathVariable("seatId") Long seatId, @RequestParam("type") SeatType type) {
        SeatGridDTO result = seatService.updateSeatType(seatId, type);
        return ResponseEntity.ok(result);
    }

    @PutMapping("/section/{sectionId}/rows/{rowName}")
    public ResponseEntity<SeatGridDTO> updateSeatsTypes(@PathVariable("sectionId") Long sectionId, @PathVariable("rowName") String rowName, @RequestParam("types") List<SeatType> types) {
        SeatGridDTO result = seatService.updateSeatsTypes(sectionId, rowName, types);
        return ResponseEntity.ok(result);
    }
    
    @PostMapping("/{seatId}/viewpoints")
    public ResponseEntity<?> addSeatViewpoints(@PathVariable("seatId") Long id, @RequestParam("files") List<MultipartFile> files) {
        Seat seat = seatService.addSeatViewpoints(id, files);
        return ResponseEntity.ok(seat);
    }

    @GetMapping("/{seatId}/viewpoints")
    public ResponseEntity<Seat> getSeatViewpoints(@PathVariable("seatId") Long seatId) {
        Seat seat = seatService.getSeatViewpoints(seatId);
        return ResponseEntity.ok(seat);
    }

    @DeleteMapping("/{seatId}/viewpoints")
    public ResponseEntity<?> removeSeatViewpoints(@PathVariable("seatId") Long id, @RequestParam("id") List<Long> viewpointIds) {
        seatService.removeSeatViewpoints(id, viewpointIds);
        return ResponseEntity.ok(Map.of("result", "success"));
    }

    // 개별 좌석 상세 조회
    @GetMapping("/{seatId}")
    public ResponseEntity<Seat> getSeat(@PathVariable("seatId") Long seatId) {
        Seat seat = seatService.findById(seatId);
        return ResponseEntity.ok(seat);
    }
}
