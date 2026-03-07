package com.team_tree.urmole.interfaces.dto.request.team;

import java.time.LocalDateTime;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class TeamUpdateReqDTO {
    @NotBlank(message = "팀 이름은 필수입니다.")
    private String name;

    private LocalDateTime foundationDate;

    @Builder.Default
    private LocalDateTime updataAt = LocalDateTime.now();
}
