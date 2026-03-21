package com.team_tree.urmole.interfaces.dto.response.team;

import java.time.LocalDate;
import java.time.LocalDateTime;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class TeamRespDTO {
    private Long id;
    private String name;
    private String description;
    private LocalDate foundationDate;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
