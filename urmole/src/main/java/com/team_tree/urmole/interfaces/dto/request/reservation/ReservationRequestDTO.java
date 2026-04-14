package com.team_tree.urmole.interfaces.dto.request.reservation;

import java.util.List;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ReservationRequestDTO {
    private Long scheduleId;
    private List<Long> seatIds;
    private Long sectionId;
    private Long userId;
}
