package com.team_tree.urmole.infrastructure.persistence.entity;

import com.team_tree.urmole.domain.stadium.model.StadiumType;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Entity
@Getter
@Builder
@AllArgsConstructor
@NoArgsConstructor
@Table(name = "tbl_stadium_teams")
public class StadiumTeamEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "team_id", nullable = false)
    private TeamEntity team;

    @ManyToOne
    @JoinColumn(name = "stadium_id", nullable = false)
    private StadiumEntity stadium;

    @Enumerated(EnumType.STRING)
    @Column(name = "stadium_type")
    private StadiumType stadiumType;

    private boolean isHome;
    private Integer priority;

    public void setTeam(TeamEntity team) {
        this.team = team;
    }

    public void setStadium(StadiumEntity stadium) {
        this.stadium = stadium;
    }

    public void setHome(boolean isHome) {
        this.isHome = isHome;
    }

    public void setPriority(Integer priority) {
        this.priority = priority;
    }
}
