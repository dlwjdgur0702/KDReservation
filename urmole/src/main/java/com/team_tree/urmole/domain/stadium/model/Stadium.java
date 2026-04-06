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
    private boolean isDeleted;

    @Builder.Default
    private List<StadiumTeamEntity> stadiumTeams = new ArrayList<>();

    public StadiumEntity toEntity() {
        return StadiumEntity.builder()
                .id(id)
                .name(name)
                .address(address)
                .totalSeats(totalSeats)
                .isDeleted(isDeleted)
                .build();
    }

    public static Stadium fromEntity(StadiumEntity entity) {
        if (entity == null) return null;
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

    public void addStadiumTeam(StadiumTeamEntity stadiumTeam) {
        this.stadiumTeams.add(stadiumTeam);
    }
}
