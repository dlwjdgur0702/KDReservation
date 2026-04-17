package com.team_tree.urmole.interfaces.dto.request.reservation;

import lombok.Data;
import java.time.LocalDate;

@Data
public class ReservationSearchDTO {
    private String keyword;
    private String status;
    private LocalDate reservationDate;
    private LocalDate matchDate;
    private LocalDate paymentDate;
}
