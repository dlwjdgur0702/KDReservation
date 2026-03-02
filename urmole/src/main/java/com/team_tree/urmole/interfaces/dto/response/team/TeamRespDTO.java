package com.team_tree.urmole.interfaces.dto.response.team;

import java.time.LocalDateTime;

import lombok.Data;

@Data
public class TeamRespDTO {
    private Long id;
    private String name;
    private LocalDateTime foundationDate;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}



    
