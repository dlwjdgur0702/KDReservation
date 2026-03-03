package com.team_tree.urmole.interfaces.dto.request.Stadium;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class StadiumRequestDTO {
    
    private String name;

    private String address;

    private int totalSeats;

    private Long team_Id;

}
