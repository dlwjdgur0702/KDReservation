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
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    @Builder.Default
    private final List<StadiumTeamEntity> stadiumTeams = new ArrayList<>();

    private boolean isDeleted;

    public StadiumEntity toEntity() {
        LocalDateTime now = LocalDateTime.now();
        return StadiumEntity.builder()
                .id(id)
                .name(name)
                .address(address)
                .totalSeats(totalSeats)
                .createdAt(now)
                .updatedAt(now)
                .isDeleted(isDeleted)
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
