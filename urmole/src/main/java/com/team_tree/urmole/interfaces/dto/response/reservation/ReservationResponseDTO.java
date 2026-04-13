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
    private String userName;
    private int seatCount;
    private LocalDateTime createdAt;

    private String paymentCode;
    private String payMethod;
    private LocalDateTime paidAt;

    public static ReservationResponseDTO fromEntity(ReservationEntity entity) {
        return ReservationResponseDTO.builder()
                .id(entity.getId())
                .totalAmount(entity.getTotal_amount())
                .status(entity.getStatus() != null ? entity.getStatus().name() : null)
                .reservationCode(entity.getReservation_code())
                .userEmail(entity.getUser() != null ? entity.getUser().getEmail() : null)
                .userName(entity.getUser() != null ? entity.getUser().getName() : null)
                .seatCount(entity.getScheduleSeats() != null ? entity.getScheduleSeats().size() : 0)
                .createdAt(entity.getCreatedAt())
                .paymentCode(entity.getPayment() != null ? entity.getPayment().getPaymentCode() : null)
                .payMethod(entity.getPayment() != null ? entity.getPayment().getPayMethod() : null)
                .paidAt(entity.getPayment() != null ? entity.getPayment().getPaidAt() : null)
                .build();
    }
}
