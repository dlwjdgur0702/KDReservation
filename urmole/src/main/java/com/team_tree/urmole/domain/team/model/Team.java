package com.team_tree.urmole.domain.team.model;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

import com.team_tree.urmole.infrastructure.persistence.entity.ImageEntity;
import com.team_tree.urmole.infrastructure.persistence.entity.StadiumTeamEntity;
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
    private List<StadiumTeamEntity> stadiumTeams = new ArrayList<>();

    private ImageEntity logo;

    public void addStadiumTeam(List<StadiumTeamEntity> stadiumTeams) {
        this.stadiumTeams.addAll(stadiumTeams);
    }

    public void removeStadiumTeam(StadiumTeamEntity stadiumTeam) {
        this.stadiumTeams.remove(stadiumTeam);
    }

    public TeamEntity toEntity() {
        LocalDateTime now = LocalDateTime.now();
        return TeamEntity.builder()
                .id(id)
                .name(name)
                .foundationDate(foundationDate)
                .createdAt(now)
                .updatedAt(now)
                .stadiumTeams(stadiumTeams)
                .logo(logo)
                .build();
    }

    public static Team fromEntity(TeamEntity entity) {
        return Team.builder()
                .id(entity.getId())
                .name(entity.getName())
                .foundationDate(entity.getFoundationDate())
                .createdAt(entity.getCreatedAt())
                .updatedAt(entity.getUpdatedAt())
                .stadiumTeams(entity.getStadiumTeams())
                .logo(entity.getLogo())
                .build();
    }
}
