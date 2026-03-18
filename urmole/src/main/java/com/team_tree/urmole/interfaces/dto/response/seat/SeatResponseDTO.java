package com.team_tree.urmole.interfaces.dto.response.seat;

import java.time.LocalDateTime;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SeatResponseDTO {

    private Long id;

    private String rowName;

    private Integer seatNumber;

    private String seatStatus;

    private SeatSectionResponseDTO section;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;

}
