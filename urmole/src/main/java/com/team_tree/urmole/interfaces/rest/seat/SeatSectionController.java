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

import com.team_tree.urmole.domain.seat.model.Seat;
import com.team_tree.urmole.domain.seat.model.SeatSection;
import com.team_tree.urmole.domain.seat.service.interfaces.SeatSectionService;
import com.team_tree.urmole.domain.seat.service.interfaces.SeatService; // SeatService import는 addSeatsToSection 메소드가 제거되어도, 다른 메소드에서 사용될 수 있으므로 유지될 수 있습니다.

import lombok.RequiredArgsConstructor;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/seatsections")
public class SeatSectionController {

    private final SeatSectionService seatSectionService;
    // SeatService는 addSeatsToSection 메소드가 제거되더라도, 
    // 다른 메소드(예: SeatController에서 좌석 정보 조회 시)에서 필요할 수 있으므로 유지합니다.
    private final SeatService seatService; 

    // 1. 좌석 섹션 생성 (프론트엔드: /admin/stadiums/section/~ 의 일부로 사용될 수 있음)
    @PostMapping
    public ResponseEntity<SeatSection> create(@RequestBody SeatSection seatSection) {
        SeatSection createdSection = seatSectionService.create(seatSection);
        return ResponseEntity.ok(createdSection);
    }

    // 2. 좌석 섹션 수정 (프론트엔드: /admin/stadiums/section/:sectionId/modify)
    @PutMapping("/{id}")
    public ResponseEntity<SeatSection> update(@PathVariable("id") Long id, @RequestBody SeatSection seatSection) {
        SeatSection updatedSection = seatSectionService.update(id, seatSection);
        return ResponseEntity.ok(updatedSection);
    }

    // 3. 특정 좌석 섹션 상세 조회 (프론트엔드: /admin/stadiums/section/:sectionId - 추후 구체화 필요)
    @GetMapping("/{id}")
    public ResponseEntity<SeatSection> findById(@PathVariable("id") Long id) {
        SeatSection seatSection = seatSectionService.findByIdWithStadium(id);
        return ResponseEntity.ok(seatSection);
    }

    // 4. 특정 경기장의 좌석 섹션 목록 조회 (프론트엔드: /admin/stadiums/:stadiumId/sections - 추후 구체화 필요)
    @GetMapping("/stadium/{stadiumId}")
    public ResponseEntity<List<SeatSection>> findByStadium(@PathVariable("stadiumId") Long stadiumId) {
        List<SeatSection> sections = seatSectionService.findByStadiumId(stadiumId);
        return ResponseEntity.ok(sections);
    }

    // 5. 모든 좌석 섹션 목록 조회 메소드
    // @GetMapping
    // public ResponseEntity<List<SeatSection>> getAllSections() {
    //     List<SeatSection> sections = seatSectionService.getAllSections(); 
    //     return ResponseEntity.ok(sections);
    // }

    // 6. 특정 좌석 섹션에 좌석 추가 메소드
    // @PostMapping("/{sectionId}/seats")
    // public ResponseEntity<List<Seat>> addSeatsToSection(@PathVariable("sectionId") Long sectionId, @RequestBody SeatCreateRequestDTO request) {
    //     System.out.println("좌석 추가 요청: Section ID=" + sectionId + ", Request Data=" + request);
    //     return ResponseEntity.ok(List.of()); 
    // }

    // 7. 좌석 섹션 삭제 
    // @DeleteMapping("/{id}")
    // public ResponseEntity<Void> delete(@PathVariable Long id) {
    //     // seatSectionService.delete(id); // 실제 삭제 로직 호출 (SeatSectionService에 delete 메서드가 있다고 가정)
    //     System.out.println("좌석 섹션 삭제 요청: ID=" + id);
    //     // 실제 구현 시: seatSectionService.delete(id);
    //     return ResponseEntity.ok().build(); // 성공적으로 삭제되었다고 가정 (실제 삭제 로직은 주석 처리됨)
    // }
}
