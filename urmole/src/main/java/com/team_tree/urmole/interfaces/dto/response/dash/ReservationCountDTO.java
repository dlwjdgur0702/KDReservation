package com.team_tree.urmole.interfaces.dto.response.dash;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ReservationCountDTO {
    private Long thisMonthCount;
    private Long prevMonthCount;
    private Float growthRate;
}
