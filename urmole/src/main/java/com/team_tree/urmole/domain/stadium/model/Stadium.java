package com.team_tree.urmole.domain.stadium.model;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

import com.team_tree.urmole.infrastructure.persistence.entity.StadiumEntity;
import com.team_tree.urmole.infrastructure.persistence.entity.StadiumTeamEntity;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class Stadium {
    private Long id;
    private String name;
    private String address;
    private int totalSeats;
    private boolean isHome; // 프론트엔드에서 보낸 홈구장 여부를 받기 위함
    private Integer priority; // 구장 우선순위 (1구장, 2구장 등)
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private boolean isDeleted;

    @Builder.Default
    private final List<StadiumTeamEntity> stadiumTeams = new ArrayList<>();

    public StadiumEntity toEntity() {
        return StadiumEntity.builder()
                .id(id)
                .name(name)
                .address(address)
                .totalSeats(totalSeats)
                .isDeleted(isDeleted)
                // createdAt, updatedAt은 JPA Auditing이 처리하므로 제외
                .build();
    }

    public static Stadium fromEntity(StadiumEntity entity) {
        return Stadium.builder()
                .id(entity.getId())
                .name(entity.getName())
                .address(entity.getAddress())
                .totalSeats(entity.getTotalSeats())
                .createdAt(entity.getCreatedAt())
                .updatedAt(entity.getUpdatedAt())
                .isDeleted(entity.isDeleted())
                .build();
    }
}
