package com.team_tree.urmole.interfaces.dto.request.stadium;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class StadiumRequestDTO {
    private Long id;
    
    private String name;

    private String address;

    private int totalSeats;

    
}
