package com.team_tree.urmole.interfaces.dto.request.team;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class TeamCreateReqDTO {
    @NotBlank(message = "팀 이름은 필수입니다.")
    private String name;
}
