package com.team_tree.urmole.interfaces.dto.response.seat;

import java.util.ArrayList;
import java.util.List;

import com.team_tree.urmole.domain.seat.model.Seat;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SeatGridDTO {
    private String rowName;
    
    @Builder.Default
    private List<Seat> seats = new ArrayList<>();

    public void addSeat(Seat seat) {
        seats.add(seat);
    }
}
