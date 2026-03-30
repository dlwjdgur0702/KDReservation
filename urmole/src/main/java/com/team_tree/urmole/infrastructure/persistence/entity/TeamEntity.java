package com.team_tree.urmole.infrastructure.persistence.entity;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedDate;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OneToOne;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.ToString;

@Entity
@Getter
@ToString
@Builder
@AllArgsConstructor
@NoArgsConstructor
@Table(name = "tbl_team")
public class TeamEntity {
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Id
    private Long id;

    private String name;

    private LocalDate foundationDate;

    @CreatedDate
    @Column(updatable = false)
    private LocalDateTime createdAt;

    @LastModifiedDate
    private LocalDateTime updatedAt;

    @OneToMany(mappedBy = "team", cascade = CascadeType.ALL, orphanRemoval = true)
    @Builder.Default
    private final List<StadiumTeamEntity> stadiumTeams = new ArrayList<>();

    @OneToOne
    @JoinColumn(name = "team_logo_id")
    private ImageEntity logo;

    @Builder.Default
    private boolean isMyTeam = false;

    @Builder.Default
    private boolean isDeleted = false;

    public void setName(String name) {
        this.name = name;
    }

    public void setFoundationDate(LocalDate foundationDate) {
        this.foundationDate = foundationDate;
    }

    public void setIsMyTeam(boolean isMyTeam) {
        this.isMyTeam = isMyTeam;
    }

    public void addStadiumTeam(StadiumTeamEntity stadiumTeam) {
        stadiumTeams.add(stadiumTeam);
        stadiumTeam.setTeam(this);
    }

    public void removeStadiumTeam(StadiumTeamEntity stadiumTeam) {
        stadiumTeams.remove(stadiumTeam);
    }

    public void setLogo(ImageEntity logo) {
        this.logo = logo;
    }

    public void isDeleted(boolean isDeleted) {
        this.isDeleted = isDeleted;
    }
}
