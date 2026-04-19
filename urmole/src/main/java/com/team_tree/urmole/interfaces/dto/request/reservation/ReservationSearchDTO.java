package com.team_tree.urmole.interfaces.dto.request.reservation;

import java.time.LocalDate;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ReservationSearchDTO {
    private String keyword;
    private String status;
    private LocalDate reservationDate;
    private LocalDate matchDate;
    private LocalDate paymentDate;
}
