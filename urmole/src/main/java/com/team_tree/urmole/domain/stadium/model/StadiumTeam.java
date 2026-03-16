package com.team_tree.urmole.domain.stadium.model;

import com.team_tree.urmole.domain.team.model.Team;
import com.team_tree.urmole.infrastructure.persistence.entity.StadiumTeamEntity;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class StadiumTeam {
    private Long id;
    private Team team;
    private Stadium stadium;
    private boolean isHome;
    private Integer priority;

    public void setIsHome(boolean value) {
        this.isHome = value;
    }

    public void setPriority(Integer value) {
        this.priority = value < 0 ? 0 : value;
    }

    public StadiumTeamEntity toEntity() {
        return StadiumTeamEntity.builder()
                .id(id)
                .team(team.toEntity())
                .stadium(stadium.toEntity())
                .isHome(isHome)
                .priority(priority)
                .build();
    }

    public static StadiumTeam fromEntity(StadiumTeamEntity entity) {
        return StadiumTeam.builder()
                .id(entity.getId())
                .team(Team.fromEntity(entity.getTeam()))
                .stadium(Stadium.fromEntity(entity.getStadium()))
                .isHome(entity.isHome())
                .priority(entity.getPriority())
                .build();
    }
}
