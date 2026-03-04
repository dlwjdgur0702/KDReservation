package com.team_tree.urmole.interfaces.dto.response.match_schedule;

import java.time.LocalDateTime;

import com.team_tree.urmole.interfaces.dto.response.match.MatchRespDTO;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class MatchScheduleRespDTO {
    private Long id;
    private LocalDateTime matchDate;
    private MatchRespDTO match;
    
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
