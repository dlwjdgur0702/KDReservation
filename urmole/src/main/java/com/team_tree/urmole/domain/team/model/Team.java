package com.team_tree.urmole.domain.team.model;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

import com.team_tree.urmole.domain.common.model.Image;
import com.team_tree.urmole.domain.stadium.model.StadiumTeam;
import com.team_tree.urmole.infrastructure.persistence.entity.TeamEntity;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class Team {
    private Long id;
    private String name;
    private LocalDate foundationDate;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    @Builder.Default
    private List<StadiumTeam> stadiumTeams = new ArrayList<>();

    private Image logo;

    private boolean isMyTeam;

    private boolean isDeleted;


    public TeamEntity toEntity() {
        LocalDateTime now = LocalDateTime.now();
        return TeamEntity.builder()
                .id(id)
                .name(name)
                .foundationDate(foundationDate)
                .createdAt(now)
                .updatedAt(now)
                .stadiumTeams(stadiumTeams.stream().map(st -> st.toEntityWithStadium()).toList())
                .logo(logo != null ? logo.toEntity() : null)
                .isMyTeam(isMyTeam)
                .build();
    }

    public static Team fromEntity(TeamEntity entity) {
        if (entity == null) return null;
        
        List<StadiumTeam> stadiumTeams = null;
        if (entity.getStadiumTeams() != null) {
            stadiumTeams = entity.getStadiumTeams().stream()
                    .map(StadiumTeam::fromEntityWithStadium)
                    .toList();
        }

        return Team.builder()
                .id(entity.getId())
                .name(entity.getName())
                .foundationDate(entity.getFoundationDate())
                .createdAt(entity.getCreatedAt())
                .updatedAt(entity.getUpdatedAt())
                .stadiumTeams(stadiumTeams != null ? stadiumTeams : new ArrayList<>())
                .logo(entity.getLogo() != null ? Image.fromEntity(entity.getLogo()) : null)
                .isMyTeam(entity.isMyTeam())
                .isDeleted(entity.isDeleted())
                .build();
    }
}
