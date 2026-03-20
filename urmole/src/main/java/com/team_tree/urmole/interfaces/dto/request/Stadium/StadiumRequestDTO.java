package com.team_tree.urmole.interfaces.dto.request.stadium;

import java.util.List;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class StadiumRequestDTO {

    private Long id;

    @NotBlank(message = "경기장 이름은 필수입니다.")
    private String name;

    @NotBlank(message = "경기장 주소는 필수입니다.")
    private String address;

    @Min(value = 1, message = "총 좌석 수는 1개 이상이어야 합니다.")
    private int totalSeats;

    private List<Long> teamIds;

}
