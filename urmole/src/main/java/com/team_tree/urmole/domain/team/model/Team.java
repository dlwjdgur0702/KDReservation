package com.team_tree.urmole.domain.team.model;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

import com.team_tree.urmole.domain.stadium_team.model.StadiumTeam;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.OneToMany;
import jakarta.persistence.CascadeType;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Entity
@Getter
@AllArgsConstructor
@NoArgsConstructor
@Builder
@Table(name="tbl_team")
public class Team {
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Id
    private Long id;

    private String name;

    private LocalDateTime foundationDate;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;

    @OneToMany(mappedBy = "team", cascade = CascadeType.ALL)
    @Builder.Default
    private List<StadiumTeam> stadiumTeams = new ArrayList<>();


    public void updateName(String name) {
        this.name = name;
    }

    public void updateFoundationDate(LocalDateTime foundationDate) {
        this.foundationDate = foundationDate;
    }

    public void addStadiumTeam(StadiumTeam stadiumTeam) {
        this.stadiumTeams.add(stadiumTeam);
    }
}
