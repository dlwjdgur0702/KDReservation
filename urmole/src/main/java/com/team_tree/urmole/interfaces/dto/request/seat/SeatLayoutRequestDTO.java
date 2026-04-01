package com.team_tree.urmole.interfaces.dto.request.seat;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.util.List;
import java.util.Map;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class SeatLayoutRequestDTO {
    private Map<String, List<SeatDTO>> rows;
}
