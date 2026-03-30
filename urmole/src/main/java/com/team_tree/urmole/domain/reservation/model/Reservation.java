package com.team_tree.urmole.domain.reservation.model;

import java.time.LocalDateTime;

import com.team_tree.urmole.domain.match.model.ScheduleSeat;
import com.team_tree.urmole.domain.seat.model.SeatSection;
import com.team_tree.urmole.domain.user.model.Users;
import com.team_tree.urmole.infrastructure.persistence.entity.ReservationEntity;

import jakarta.persistence.OneToOne;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class Reservation {

    private Long id;
    private int total_amount;
    // private ReservationStatus status;
    private LocalDateTime expiresAt;
    private String reservation_code;
    private Users user;
    private ScheduleSeat scheduleSeat;

    @Builder.Default
    private LocalDateTime createdAt = LocalDateTime.now();
    @Builder.Default
    private LocalDateTime updatedAt = LocalDateTime.now();

    public static Reservation fromEntity(ReservationEntity entity) {

        return Reservation.builder()
                .id(entity.getId())
                .user(Users.fromEntity(entity.getUser()))
                .scheduleSeat(ScheduleSeat.builder()
                        .id(entity.getScheduleSeat().getId()).build())
                .total_amount(entity.getTotal_amount())
                .expiresAt(entity.getExpiresAt())
                .reservation_code(entity.getReservation_code())
                .createdAt(entity.getCreatedAt() != null ? entity.getCreatedAt() : LocalDateTime.now())
                .updatedAt(entity.getUpdatedAt() != null ? entity.getUpdatedAt() : LocalDateTime.now())
                .build();
    }
}
