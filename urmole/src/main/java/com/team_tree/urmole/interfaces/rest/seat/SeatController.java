package com.team_tree.urmole.interfaces.rest.seat;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.team_tree.urmole.domain.seat.model.Seat;
import com.team_tree.urmole.domain.seat.service.interfaces.SeatService;
import com.team_tree.urmole.infrastructure.persistence.entity.SeatEntity;
import com.team_tree.urmole.interfaces.dto.request.seat.SeatCreateRequestDTO;
import com.team_tree.urmole.interfaces.dto.request.seat.SeatLayoutUpdateDTO;

import lombok.RequiredArgsConstructor;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/seats")
public class SeatController {

    private final SeatService seatService;

    // 1. 좌석 행 생성 (관리자용)
    // @PostMapping("/row")
    // public ResponseEntity<List<Seat>> createSeatsByRow(@RequestBody SeatCreateRequestDTO request) {
    //     List<Seat> createdSeats = seatService.createSeatsByRow(request);
    //     return ResponseEntity.ok(createdSeats);
    // }

    // // 2. 구역 레이아웃 편집 (통로/기둥 설정 및 번호 재부여)
    // @PatchMapping("/layout")
    // public ResponseEntity<List<Seat>> updateLayout(@RequestBody SeatLayoutUpdateDTO request) {
    //     List<Seat> updatedLayout = seatService.updateLayout(request);
    //     return ResponseEntity.ok(updatedLayout);
    // }

    // 3. 특정 구역 좌석 전체 조회 (그리드/배치도 출력용)
    @GetMapping("/section/{sectionId}")
    public ResponseEntity<List<SeatEntity>> getSeatsBySection(@PathVariable("sectionId") Long sectionId) {
        List<SeatEntity> seats = seatService.findBySectionIdOrderByRowYAscColXAsc(sectionId);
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
