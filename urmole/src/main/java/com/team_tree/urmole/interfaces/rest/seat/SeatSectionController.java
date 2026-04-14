package com.team_tree.urmole.interfaces.rest.seat;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.team_tree.urmole.domain.seat.model.SeatSection;
import com.team_tree.urmole.domain.seat.service.interfaces.SeatSectionService;
import com.team_tree.urmole.domain.seat.service.interfaces.SeatService;
import com.team_tree.urmole.interfaces.dto.request.seat.SeatLayoutRequestDTO;

import lombok.RequiredArgsConstructor;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/seatsections")
public class SeatSectionController {

    private final SeatSectionService seatSectionService;
    private final SeatService seatService; 

    @GetMapping("/{id}")
    public ResponseEntity<SeatSection> findById(@PathVariable("id") Long id) {
        SeatSection seatSection = seatSectionService.findByIdWithStadium(id);
        return ResponseEntity.ok(seatSection);
    }

    @GetMapping("/stadium/{stadiumId}")
    public ResponseEntity<List<SeatSection>> findByStadium(@PathVariable("stadiumId") Long stadiumId) {
        List<SeatSection> sections = seatSectionService.findByStadiumId(stadiumId);
        return ResponseEntity.ok(sections);
    }

    // 이 부분이 저장 핵심입니다. 경로를 명확히 합니다.
    @PostMapping("/{sectionId}/seats")
    @PreAuthorize("hasRole('ROLE_ADMIN')")
    @Deprecated
    public ResponseEntity<Void> saveSeatsToSection(
            @PathVariable(value = "sectionId") Long sectionId, 
            @RequestBody SeatLayoutRequestDTO request) {
        
        System.out.println(">>> [DEBUG] SeatSectionController.saveSeatsToSection 호출됨!");
        System.out.println(">>> [DEBUG] Section ID: " + sectionId);
        
        seatService.saveSeats(sectionId, request);
        return ResponseEntity.ok().build();
    }

    @PostMapping
    // @PreAuthorize("hasRole('ROLE_ADMIN')")
    public ResponseEntity<SeatSection> create(@RequestBody SeatSection seatSection) {
        SeatSection createdSection = seatSectionService.create(seatSection);
        return ResponseEntity.ok(createdSection);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ROLE_ADMIN')")
    public ResponseEntity<SeatSection> update(@PathVariable("id") Long id, @RequestBody SeatSection seatSection) {
        SeatSection updatedSection = seatSectionService.update(id, seatSection);
        return ResponseEntity.ok(updatedSection);
    }
}
