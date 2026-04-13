package com.team_tree.urmole.interfaces.dto.response.reservation;

import com.team_tree.urmole.infrastructure.persistence.entity.ReservationEntity;
import lombok.Builder;
import lombok.Data;
import java.time.LocalDateTime;

@Data
@Builder
public class ReservationResponseDTO {
    private Long id;
    private int totalAmount;
    private String status;
    private String reservationCode;
    private String userEmail;
    private String paymentCode;
    private int seatCount;
    private LocalDateTime createdAt;

    public static ReservationResponseDTO fromEntity(ReservationEntity entity) {
        return ReservationResponseDTO.builder()
                .id(entity.getId())
                .totalAmount(entity.getTotal_amount())
                .status(entity.getStatus() != null ? entity.getStatus().name() : null)
                .reservationCode(entity.getReservation_code())
                .userEmail(entity.getUser() != null ? entity.getUser().getEmail() : null)
                .paymentCode(entity.getPayment() != null ? entity.getPayment().getPaymentCode() : null)
                .seatCount(entity.getScheduleSeats() != null ? entity.getScheduleSeats().size() : 0)
                .createdAt(entity.getCreatedAt())
                .build();
    }
}
