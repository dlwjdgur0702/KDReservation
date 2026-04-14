package com.team_tree.urmole.domain.reservation.model;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

import com.team_tree.urmole.domain.match.model.MatchSchedule;
import com.team_tree.urmole.domain.payment.model.Payment;
import com.team_tree.urmole.domain.user.model.Users;
import com.team_tree.urmole.infrastructure.persistence.entity.ReservationEntity;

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
    private ReservationStatus status;
    private LocalDateTime expiresAt;
    private String reservation_code;
    private Users user;
    private MatchSchedule matchSchedule;
    private List<String> seatNames;

    @Builder.Default
    private LocalDateTime createdAt = LocalDateTime.now();
    @Builder.Default
    private LocalDateTime updatedAt = LocalDateTime.now();

    public static Reservation fromEntity(ReservationEntity entity) {

        List<String> seatNames = new java.util.ArrayList<>();

        if (entity.getScheduleSeats() != null && !entity.getScheduleSeats().isEmpty()) {
            seatNames = entity.getScheduleSeats().stream()
                .map(ss -> {
                    var seat = ss.getSeat();
                    char rowChar = (char) (int) seat.getRowY();
                    return seat.getSection().getName() + " " + rowChar + "-" + seat.getColX();
                })
                .collect(Collectors.toList());
        }

        return Reservation.builder()
                .id(entity.getId())
                .user(Users.fromEntity(entity.getUser()))
                .status(entity.getStatus())
                .matchSchedule(MatchSchedule.builder()
                        .id(entity.getMatchScheduleEntity().getId()) 
                .build())
                .total_amount(entity.getTotal_amount())
                .expiresAt(entity.getExpiresAt())
                .reservation_code(entity.getReservation_code())
                .seatNames(seatNames)
                .createdAt(entity.getCreatedAt() != null ? entity.getCreatedAt() : LocalDateTime.now())
                .updatedAt(entity.getUpdatedAt() != null ? entity.getUpdatedAt() : LocalDateTime.now())
                .build();
    }
}
