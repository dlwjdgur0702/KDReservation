package com.team_tree.urmole.domain.team.model;

import java.time.LocalDateTime;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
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

    private LocalDateTime createAt;

    private LocalDateTime updateAt;

    public void updateName(String name) {
        this.name = name;
    }

    public void updateFoundationDate(LocalDateTime foundationDate) {
        this.foundationDate = foundationDate;
    }
}
