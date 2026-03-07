package com.team_tree.urmole.interfaces.dto.response.team;

import java.time.LocalDateTime;
import java.util.List;

import com.team_tree.urmole.interfaces.dto.response.stadium_team.StadiumTeamRespDTO;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;


@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class TeamWithStadiumRespDTO {
    private Long id;
    private String name;
    private LocalDateTime foundationDate;
    private List<StadiumTeamRespDTO> stadiumTeams;
    
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
