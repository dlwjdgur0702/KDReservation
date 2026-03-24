package com.team_tree.urmole.domain.match.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class MatchSeat {
    private Long scheduleId;
    private Long userId;
    private Long seatId;
    private String status;
}
