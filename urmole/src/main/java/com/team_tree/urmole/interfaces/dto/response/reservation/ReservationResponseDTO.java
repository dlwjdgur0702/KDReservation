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
    private String userPhone;
    private int seatCount;
    private LocalDateTime createdAt;
    private LocalDateTime matchTime;
    private String matchTitle;
    private String stadium;     
    private String paymentCode;
    private String payMethod;
    private LocalDateTime paidAt;
    

    public static ReservationResponseDTO fromEntity(ReservationEntity entity) {
        String stadiumName = "정보 없음";
        if (entity.getMatchScheduleEntity() != null && entity.getMatchScheduleEntity().getMatch() != null) {
            if (entity.getMatchScheduleEntity().getMatch().getStadium() != null) {
                stadiumName = entity.getMatchScheduleEntity().getMatch().getStadium().getName();
            }
        }

        return ReservationResponseDTO.builder()
                .id(entity.getId())
                .totalAmount(entity.getTotal_amount())
                .status(entity.getStatus() != null ? entity.getStatus().name() : "unknown")
                .reservationCode(entity.getReservation_code() != null ? entity.getReservation_code() : "")
                .userEmail(entity.getUser() != null ? entity.getUser().getEmail() : "정보 없음")
                .userName(entity.getUser() != null ? entity.getUser().getName() : "정보 없음")
                .userPhone(entity.getUser() != null ? entity.getUser().getPhone() : "정보 없음")
                .seatCount(entity.getScheduleSeats() != null ? entity.getScheduleSeats().size() : 0)
                .createdAt(entity.getCreatedAt())
                .matchTime(entity.getMatchScheduleEntity() != null ? entity.getMatchScheduleEntity().getMatchDate() : null)
                .matchTitle(entity.getMatchScheduleEntity() != null ? entity.getMatchScheduleEntity().getTitle() : "경기 정보 없음")
                .stadium(stadiumName)
                .paymentCode(entity.getPayment() != null ? entity.getPayment().getPaymentCode() : "미결제")
                .payMethod(entity.getPayment() != null ? entity.getPayment().getPayMethod() : "없음")
                .paidAt(entity.getPayment() != null ? entity.getPayment().getPaidAt() : null)
                .build();
    }
}
