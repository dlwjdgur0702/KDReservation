package com.team_tree.urmole.interfaces.dto.request.team;

import java.time.LocalDate;

import com.team_tree.urmole.interfaces.dto.request.stadium.StadiumRequestDTO;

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

    private StadiumRequestDTO stadium;

    private boolean isHome;

    private Integer priority;
}
