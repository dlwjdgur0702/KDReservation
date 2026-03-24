package com.team_tree.urmole.interfaces.rest.seat;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.team_tree.urmole.domain.seat.model.SeatSection;
import com.team_tree.urmole.domain.seat.service.interfaces.SeatSectionService;

import lombok.RequiredArgsConstructor;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/seatsections")
public class SeatSectionController {

    private final SeatSectionService seatSectionService;

    // 1. 좌석 섹션 생성
    @PostMapping
    public ResponseEntity<SeatSection> create(@RequestBody SeatSection seatSection) {
        SeatSection createdSection = seatSectionService.create(seatSection);
        return ResponseEntity.ok(createdSection);
    }

    // 2. 좌석 섹션 수정
    @PutMapping("/{id}")
    public ResponseEntity<SeatSection> update(@PathVariable("id") Long id, @RequestBody SeatSection seatSection) {
        SeatSection updatedSection = seatSectionService.update(id, seatSection);
        return ResponseEntity.ok(updatedSection);
    }

    // 3. 좌석 섹션 상세 조회 (구장 정보 포함)
    @GetMapping("/{id}")
    public ResponseEntity<SeatSection> findById(@PathVariable("id") Long id) {
        SeatSection seatSection = seatSectionService.findByIdWithStadium(id);
        return ResponseEntity.ok(seatSection);
    }

    // 4. 특정 구장의 모든 좌석 섹션 조회
    @GetMapping("/stadium/{stadiumId}")
    public ResponseEntity<List<SeatSection>> findByStadium(@PathVariable("stadiumId") Long stadiumId) {
        List<SeatSection> sections = seatSectionService.findByStadiumId(stadiumId);
        return ResponseEntity.ok(sections);
    }
    
    // 추가: 삭제 기능 (필요 시)
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        // seatSectionService에 삭제 로직이 있다면 호출
        // seatSectionService.delete(id); 
        return ResponseEntity.ok().build();
    }
}