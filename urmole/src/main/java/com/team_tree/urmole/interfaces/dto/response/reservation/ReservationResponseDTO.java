package com.team_tree.urmole.interfaces.dto.response.reservation;

import com.team_tree.urmole.infrastructure.persistence.entity.ReservationEntity;
import com.team_tree.urmole.infrastructure.persistence.entity.ScheduleSeatEntity;
import com.team_tree.urmole.infrastructure.persistence.entity.SeatEntity;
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
    private String seats;
    private LocalDateTime createdAt;
    private LocalDateTime matchTime;
    private String matchTitle;
    private String paymentCode;
    private String payMethod;
    private LocalDateTime paidAt;
    

    public static ReservationResponseDTO fromEntity(ReservationEntity entity) {
        StringBuilder seatBuilder = new StringBuilder();
        if (entity.getScheduleSeats() != null && !entity.getScheduleSeats().isEmpty()) {
            java.util.Map<String, java.util.List<Integer>> seatMap = new java.util.LinkedHashMap<>();
            
            for (ScheduleSeatEntity scheduleSeat : entity.getScheduleSeats()) {
                if (scheduleSeat.getSeat() != null) {
                    SeatEntity seat = scheduleSeat.getSeat();
                    String sectionName = (seat.getSection() != null ? seat.getSection().getName() : "");
                    String rowName = (seat.getRowName() != null ? seat.getRowName() : "");
                    
                    String sectionRow = (sectionName + " " + rowName).trim();
                    if (sectionRow.isEmpty()) sectionRow = "Unknown";
                    
                    seatMap.computeIfAbsent(sectionRow, k -> new java.util.ArrayList<>())
                           .add(seat.getSeatNumber());
                }
            }

            java.util.List<String> formattedSections = new java.util.ArrayList<>();
            for (java.util.Map.Entry<String, java.util.List<Integer>> entry : seatMap.entrySet()) {
                String sectionRow = entry.getKey();
                java.util.List<Integer> numbers = entry.getValue();
                java.util.Collections.sort(numbers);
                
                if (numbers.isEmpty()) continue;

                // Format: Prefix-Num1, Num2, Num3...
                String firstNum = String.valueOf(numbers.get(0));
                String remainingNums = numbers.size() > 1 
                    ? ", " + numbers.subList(1, numbers.size()).stream()
                                   .map(String::valueOf)
                                   .collect(java.util.stream.Collectors.joining(", "))
                    : "";
                
                formattedSections.add(sectionRow + "-" + firstNum + remainingNums);
            }
            seatBuilder.append(String.join(" / ", formattedSections));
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
                .seats(seatBuilder.toString())
                .createdAt(entity.getCreatedAt())
                .matchTime(entity.getMatchScheduleEntity() != null ? entity.getMatchScheduleEntity().getMatchDate() : null)
                .matchTitle(entity.getMatchScheduleEntity() != null ? entity.getMatchScheduleEntity().getTitle() : "경기 정보 없음")
                .paymentCode(entity.getPayment() != null ? entity.getPayment().getPaymentCode() : "미결제")
                .payMethod(entity.getPayment() != null ? entity.getPayment().getPayMethod() : "없음")
                .paidAt(entity.getPayment() != null ? entity.getPayment().getPaidAt() : null)
                .build();
    }
}
