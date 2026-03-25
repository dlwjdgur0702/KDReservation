package com.team_tree.urmole.interfaces.dto.request.team;

import java.time.LocalDate;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class TeamRequestDTO {
    @NotBlank(message = "팀 이름은 필수입니다.")
    private String name;

    private LocalDate foundationDate;

    private String description;

    private Boolean isMyTeam;
}
