package com.team_tree.urmole.interfaces.dto.request.stadium;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class StadiumCreateRequestDTO {
    private String name;
    private String address;
    private int totalSeats;
}
