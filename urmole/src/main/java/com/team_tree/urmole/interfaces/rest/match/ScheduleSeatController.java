package com.team_tree.urmole.interfaces.rest.match;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.team_tree.urmole.infrastructure.persistence.repository.ScheduleSeatRepository;

import lombok.RequiredArgsConstructor;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/schedule-seats")
public class ScheduleSeatController {

    private final ScheduleSeatRepository scheduleSeatRepository;

    @GetMapping("/match/{scheduleId}/section/{sectionId}")
    public ResponseEntity<List<?>> getSeatsStatus(
            @PathVariable("scheduleId") Long scheduleId,
            @PathVariable("sectionId") Long sectionId) {
        
        var seats = scheduleSeatRepository.findByMatchScheduleIdAndSectionId(scheduleId, sectionId);
        
        // 프론트엔드에서 사용하기 편하도록 가공하여 반환
        var result = seats.stream().map(ss -> {
            return new Object() {
                public Long id = ss.getId(); // ScheduleSeat의 ID (예약 시 사용)
                public Long seatId = ss.getSeat().getId();
                public String rowName = ss.getSeat().getRowName();
                public Integer seatNumber = ss.getSeat().getSeatNumber();
                public String status = (ss.getReservation() == null) ? "available" : "sold";
                public Integer price = ss.getSeat().getSection().getPrice();
            };
        }).collect(Collectors.toList());

        return ResponseEntity.ok(result);
    }
}
