package com.team_tree.urmole.interfaces.dto.response.Venue;

import java.time.LocalDateTime;

import lombok.Data;

@Data
public class VenueResponseDTO {

    private Long id;

    private String name;

    private String address;

    private int totalSeats;

    private LocalDateTime createAt;

    private LocalDateTime updateAt;

    private String teamName;
    
}
