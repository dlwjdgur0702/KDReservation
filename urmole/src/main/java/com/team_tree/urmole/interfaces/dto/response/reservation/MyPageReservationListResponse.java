package com.team_tree.urmole.interfaces.dto.response.reservation;

import java.util.List;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MyPageReservationListResponse {
    private List<ReservationResponseDTO> data;
    private String nextCursor;
    private Boolean hasNext;
}
