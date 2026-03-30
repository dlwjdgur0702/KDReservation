package com.team_tree.urmole.interfaces.dto.response.stadium;

import java.time.LocalDateTime;

import com.team_tree.urmole.domain.stadium.model.Stadium;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class StadiumResponseDTO {
    private Long id;
    private String name;
    private String address;
    private int totalSeats;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    
    // StadiumTeam 관계에서 오는 정보 추가
    private Integer priority;

    public static StadiumResponseDTO fromDomain(Stadium stadium, Integer priority) {
        return StadiumResponseDTO.builder()
                .id(stadium.getId())
                .name(stadium.getName())
                .address(stadium.getAddress())
                .totalSeats(stadium.getTotalSeats())
                .createdAt(stadium.getCreatedAt())
                .updatedAt(stadium.getUpdatedAt())
                .priority(priority)
                .build();
    }
}
