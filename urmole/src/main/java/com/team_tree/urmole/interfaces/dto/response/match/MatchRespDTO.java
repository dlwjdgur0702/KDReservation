package com.team_tree.urmole.interfaces.dto.response.match;

import java.time.LocalDateTime;

import com.team_tree.urmole.domain.stadium.model.Stadium;
import com.team_tree.urmole.domain.team.model.Team;
import com.team_tree.urmole.interfaces.dto.response.Stadium.StadiumResponseDTO;
import com.team_tree.urmole.interfaces.dto.response.team.TeamRespDTO;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MatchRespDTO {
    private Long id;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    private TeamRespDTO homeTimeId;

    private TeamRespDTO awayTimeId;

    private StadiumResponseDTO stadiumId;
}
