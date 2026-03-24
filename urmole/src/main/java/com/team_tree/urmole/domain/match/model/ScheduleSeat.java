package com.team_tree.urmole.domain.match.model;

import com.team_tree.urmole.domain.seat.model.Seat;
import com.team_tree.urmole.domain.user.model.Users;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class ScheduleSeat {
    private Long id;
    private MatchSchedule matchSchedule;
    private Users user;
    private Seat seat;
    private String status;
}
