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

    private boolean isDeleted;

    public void addStadiumTeam(List<StadiumTeam> stadiumTeams) {
        this.stadiumTeams.addAll(stadiumTeams);
    }

    public void removeStadiumTeam(StadiumTeam stadiumTeam) {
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
                .stadiumTeams(stadiumTeams.stream().map(st -> st.toEntity()).toList())
                .logo(logo.toEntity())
                .build();
    }

    public static Team fromEntity(TeamEntity entity) {
        return Team.builder()
                .id(entity.getId())
                .name(entity.getName())
                .foundationDate(entity.getFoundationDate())
                .createdAt(entity.getCreatedAt())
                .updatedAt(entity.getUpdatedAt())
                .stadiumTeams(entity.getStadiumTeams().stream().map(st -> StadiumTeam.fromEntity(st)).toList())
                .logo(Image.fromEntity(entity.getLogo()))
                .build();
    }
}
