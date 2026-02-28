package com.team_tree.urmole.interfaces.dto.request.venue;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class VenueRequestDTO {
    
    private String name;

    private String address;

    private int totalSeats;

    private Long team_Id;

}
