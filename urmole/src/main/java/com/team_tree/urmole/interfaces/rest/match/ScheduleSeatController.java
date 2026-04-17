package com.team_tree.urmole.interfaces.rest.match;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.team_tree.urmole.domain.payment.model.PaymentStatus;
import com.team_tree.urmole.infrastructure.persistence.repository.ScheduleSeatRepository;

import lombok.RequiredArgsConstructor;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/schedule-seats")
public class ScheduleSeatController {

    private final ScheduleSeatRepository scheduleSeatRepository;

    @lombok.Data
    @lombok.AllArgsConstructor
    public static class ScheduleSeatResponse {
        private Long id;
        private Long seatId;
        private String rowName;
        private Integer seatNumber;
        private String status;
        private Integer price;
    }

    @GetMapping("/match/{scheduleId}/section/{sectionId}")
    public ResponseEntity<List<ScheduleSeatResponse>> getSeatsStatus(
            @PathVariable("scheduleId") Long scheduleId,
            @PathVariable("sectionId") Long sectionId) {

        var seats = scheduleSeatRepository.findSeatsWithPaymentStatus(scheduleId, sectionId);

        List<ScheduleSeatResponse> result = seats.stream().map(ss -> {
            // 결제 완료(paid)만 sold, 나머지는 available
            String status = PaymentStatus.paid.name().equals(ss.getPaymentStatus()) ? "sold" : "available";
            return new ScheduleSeatResponse(
                ss.getId(),
                ss.getSeatId(),
                ss.getRowName(),
                ss.getSeatNumber(),
                status,
                ss.getPrice()
            );
        }).collect(Collectors.toList());

        return ResponseEntity.ok(result);
    }
}
