package com.team_tree.urmole.infrastructure.persistence.entity;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import com.fasterxml.jackson.annotation.JsonIgnore;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EntityListeners;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import lombok.ToString;

@Entity
@Getter
@Setter
@ToString
@Builder
@AllArgsConstructor
@NoArgsConstructor
@EntityListeners(AuditingEntityListener.class)
@Table(name = "tbl_stadium")
public class StadiumEntity {
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Id
    private Long id;

    @Column(nullable = false)
    private String name;

    @Column(nullable = false)
    private String address;

    @Column(nullable = false)
    private int totalSeats;

    @OneToMany(mappedBy = "stadium", cascade = CascadeType.ALL)
    @Builder.Default
    @JsonIgnore
    private final List<StadiumTeamEntity> stadiumTeams = new ArrayList<>();

    @CreatedDate
    @Column(updatable = false)
    private LocalDateTime createdAt;

    @LastModifiedDate
    private LocalDateTime updatedAt;

    @Builder.Default
    private boolean isDeleted = false;

    public void setName(String name) {
        this.name = name;
    }

    public void setAddress(String address) {
        this.address = address;
    }

    public void setTotalSeats(int totalSeats) {
        this.totalSeats = totalSeats;
    }

    public void isDeleted(boolean isDeleted) {
        this.isDeleted = isDeleted;
    }

    // public void addStadiumTeam(StadiumTeamEntity stadiumTeam) {
    // stadiumTeams.add(stadiumTeam);
    // }

    public void removeStadiumTeam(StadiumTeamEntity stadiumTeam) {
        stadiumTeams.remove(stadiumTeam);
    }

    public void updateStadiumInfo(String name, String address, int totalSeats) {
        this.name = name;
        this.address = address;
        this.totalSeats = totalSeats;
    }

    public void markAsDeleted() {
        this.isDeleted = true;
    }

    public void addStadiumTeam(StadiumTeamEntity stadiumTeam) {
        this.stadiumTeams.add(stadiumTeam);
        // stadiumTeam.setStadium(this); // StadiumTeamEntity에 stadium 설정 로직이 있다면 추가
    }

    public void updateTotalSeats(int count) {
        this.totalSeats = count;
    }
}
