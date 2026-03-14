package com.team_tree.urmole.domain.team.model;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedDate;

import com.team_tree.urmole.domain.stadium_team.model.StadiumTeam;
import com.team_tree.urmole.interfaces.dto.response.stadium.StadiumResponseDTO;
import com.team_tree.urmole.interfaces.dto.response.stadium_team.StadiumTeamRespDTO;
import com.team_tree.urmole.interfaces.dto.response.team.TeamWithStadiumRespDTO;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.ToString;

@Entity
@Getter
@ToString
@AllArgsConstructor
@NoArgsConstructor
@Builder
@Table(name="tbl_team")
public class Team {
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
    private final List<StadiumTeam> stadiumTeams = new ArrayList<>();

    @Builder.Default
    private boolean isDeleted = false;

    public void updateName(String name) {
        this.name = name;
    }

    public void updateFoundationDate(LocalDate foundationDate) {
        this.foundationDate = foundationDate;
    }

    public void addStadiumTeam(StadiumTeam stadiumTeam) {
        this.stadiumTeams.add(stadiumTeam);
    }

    public void removeStadiumTeam(StadiumTeam stadiumTeam) {
        this.stadiumTeams.remove(stadiumTeam);
    }

    public void deleteTeam() {
        this.isDeleted = true;
    }

    public static Team toEntity(String name, LocalDate foundationDate) {
        LocalDateTime now = LocalDateTime.now();
        return Team.builder()
            .name(name)
            .foundationDate(foundationDate)
            .createdAt(now)
            .updatedAt(now)
            .build();
    }

    public TeamWithStadiumRespDTO toDTO() {
        List<StadiumTeamRespDTO> stadiumTeamDTOs = this.getStadiumTeams().stream()
            .map(st -> StadiumTeamRespDTO.builder()
                .id(st.getId())
                .isHome(st.isHome())
                .priority(st.getPriority())
                .stadium(StadiumResponseDTO.builder()
                    .id(st.getStadium().getId())
                    .name(st.getStadium().getName())
                    .address(st.getStadium().getAddress())
                    .totalSeats(st.getStadium().getTotalSeats())
                    .createdAt(st.getStadium().getCreatedAt())
                    .updatedAt(st.getStadium().getUpdatedAt())
                    .build())
                .build())
            .toList();
        
        return TeamWithStadiumRespDTO.builder()
            .id(this.getId())
            .name(this.getName())
            .foundationDate(this.getFoundationDate())
            .stadiumTeams(stadiumTeamDTOs)
            .createdAt(this.getCreatedAt())
            .updatedAt(this.getUpdatedAt())
            .build();
    }
}
