package com.team_tree.urmole.domain.ticket.model;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

import com.team_tree.urmole.infrastructure.persistence.entity.ScheduleSeatEntity;
import com.team_tree.urmole.infrastructure.persistence.entity.SeatEntity;
import com.team_tree.urmole.infrastructure.persistence.entity.SeatSectionEntity;
import com.team_tree.urmole.infrastructure.persistence.entity.TicketEntity;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Ticket {
    private String id;
    private Long scheduleSeatId;
    private String verifyToken;
    private String sectionName;
    private String rowName;
    private Integer seatNumber;
    private Integer price;
    
    @Builder.Default
    private LocalDateTime createdAt = LocalDateTime.now();
    @Builder.Default
    private LocalDateTime updatedAt = LocalDateTime.now();

    public static Map<String, Object> getClaims(String ticketId, ScheduleSeatEntity entity) {
        Map<String, Object> claims = new HashMap<>();
        claims.put("id", ticketId);
        claims.put("scheduleSeatId", entity.getId());
        claims.put("reservationId", entity.getReservation().getId());
        claims.put("paymentId", entity.getReservation().getPayment().getId());
        claims.put("email", entity.getUsers().getEmail());
        claims.put("matchScheduleId", entity.getMatchSchedule().getId());
        claims.put("seatId", entity.getSeat().getId());
        claims.put("sectionId", entity.getSeat().getSection().getId());
        return claims;
    }

    public static Ticket fromEntity(TicketEntity entity) {
        SeatEntity seat = entity.getScheduleSeat().getSeat();
        SeatSectionEntity section = seat.getSection();
        return Ticket.builder()
            .id(entity.getId())
            .scheduleSeatId(entity.getScheduleSeat().getId())
            .verifyToken(entity.getVerifyToken())
            .sectionName(section.getName())
            .rowName(seat.getRowName())
            .seatNumber(seat.getSeatNumber())
            .price(section.getPrice())
            .createdAt(entity.getCreatedAt())
            .updatedAt(entity.getUpdatedAt())
            .build();
    }
}
