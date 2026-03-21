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

    public void setTeam(Team value) {
        this.team = value;
    }

    public void setStadium(Stadium value) {
        this.stadium = value;
    }

    public void setIsHome(boolean value) {
        this.isHome = value;
    }

    public void setPriority(Integer value) {
        this.priority = value < 0 ? 0 : value;
    }

    public StadiumTeamEntity toEntityWithStadium() {
        return StadiumTeamEntity.builder()
                .id(id)
                .isHome(isHome)
                .priority(priority)
                .stadium(stadium.toEntity())
                .build();
    }

    public StadiumTeamEntity toEntityWithTeam() {
        return StadiumTeamEntity.builder()
                .id(id)
                .isHome(isHome)
                .priority(priority)
                .team(team.toEntity())
                .build();
    }

    public static StadiumTeam fromEntityWithTeam(StadiumTeamEntity entity) {
        if (entity == null) {
            return null;
        }
        return StadiumTeam.builder()
                .id(entity.getId())
                .isHome(entity.isHome())
                .team(Team.fromEntity(entity.getTeam()))
                .priority(entity.getPriority())
                .build();
    }

    public static StadiumTeam fromEntityWithStadium(StadiumTeamEntity entity) {
        if (entity == null) {
            return null;
        }
        return StadiumTeam.builder()
                .id(entity.getId())
                .isHome(entity.isHome())
                .stadium(Stadium.fromEntity(entity.getStadium()))
                .priority(entity.getPriority())
                .build();
    }
}
