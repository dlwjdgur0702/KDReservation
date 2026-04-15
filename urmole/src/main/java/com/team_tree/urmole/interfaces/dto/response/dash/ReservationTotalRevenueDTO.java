package com.team_tree.urmole.interfaces.dto.response.dash;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ReservationTotalRevenueDTO {
    private Long thisMonthRevenue;
    private Long prevMonthRevenue;
    private Float growthRate;
}
