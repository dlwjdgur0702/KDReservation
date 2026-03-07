package com.team_tree.urmole.interfaces.dto.request.team;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

import com.team_tree.urmole.interfaces.dto.request.stadium_team.StadiumTeamReqDTO;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class TeamCreateReqDTO {
    @NotBlank(message = "팀 이름은 필수입니다.")
    private String name;

    private LocalDate foundationDate;
    
    @Builder.Default
    private List<StadiumTeamReqDTO> stadiumTeams = new ArrayList<>();
}
