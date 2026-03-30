package com.team_tree.urmole.interfaces.rest.seat;

import java.util.List;
import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.team_tree.urmole.domain.seat.model.Seat;
import com.team_tree.urmole.domain.seat.service.interfaces.SeatService;
import com.team_tree.urmole.interfaces.dto.request.seat.SeatLayoutRequestDTO;

import lombok.RequiredArgsConstructor;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/seats")
public class SeatController {

    private final SeatService seatService;

    // 1. 좌석 행 생성 (관리자용)
    @PostMapping("/section/{sectionId}")
    @PreAuthorize("hasRole('ROLE_ADMIN')")
    public ResponseEntity<?> createSeatsByRow(@PathVariable("sectionId") Long sectionId, @RequestBody SeatLayoutRequestDTO request) {
        seatService.saveSeats(sectionId, request);
        return ResponseEntity.ok(Map.of("result", "SUCCESS"));
    }

    // 3. 특정 구역 좌석 전체 조회 (그리드/배치도 출력용)
    @GetMapping("/section/{sectionId}")
    public ResponseEntity<List<Seat>> getSeatsBySection(@PathVariable("sectionId") Long sectionId) {
        List<Seat> seats = seatService.findBySectionIdOrderByRowYAscColXAsc(sectionId);
        return ResponseEntity.ok(seats);
    }

    // 4. 개별 좌석 상세 조회
    @GetMapping("/{seatId}")
    public ResponseEntity<Seat> getSeat(@PathVariable("seatId") Long seatId) {
        Seat seat = seatService.findById(seatId);
        return ResponseEntity.ok(seat);
    }

    // 5. 열 단위 삭제 (관리자용)
    // @DeleteMapping("/section/{sectionId}/row/{rowName}")
    // public ResponseEntity<Void> deleteRowSeats(@PathVariable("sectionId") Long sectionId, @PathVariable("rowName") String rowName) {
    //     seatService.deleteRowSeats(rowName, sectionId);
    //     return ResponseEntity.ok().build();
    // }
}
