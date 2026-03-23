package com.team_tree.urmole.interfaces.dto.request.match_schedule;

import java.time.LocalDateTime;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class ScheduleCreateDTO {
    @NotNull(message = "경기일은 필수입니다")
    private LocalDateTime matchDate;

    @NotBlank(message = "제목은 필수입니다")
    private String title;

    @NotNull(message = "홈팀은 필수입니다")
    private Long homeTeamId;

    @NotNull(message = "어웨이팀은 필수입니다")
    private Long awayTeamId;

    @NotNull(message = "경기장은 필수입니다")
    private Long stadiumId;
}
