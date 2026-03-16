package com.team_tree.urmole.domain.stadium_team.model;

import com.team_tree.urmole.domain.stadium.model.Stadium;
import com.team_tree.urmole.domain.team.model.Team;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Entity
@Getter
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class StadiumTeam {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "team_id", nullable = false)
    private Team team;

    @ManyToOne
    @JoinColumn(name = "stadium_id", nullable = false)
    private Stadium stadium;

    private boolean isHome;
    private Integer priority;

    public void setIsHome(boolean value) {
        this.isHome = value;
    }

    public void setPriority(Integer value) {
        this.priority = value < 0 ? 0 : value;
    }
}
