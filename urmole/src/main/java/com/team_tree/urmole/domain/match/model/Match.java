package com.team_tree.urmole.domain.match.model;

import java.time.LocalDateTime;

import com.team_tree.urmole.domain.team.model.Team;
import com.team_tree.urmole.domain.team.model.Venue;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Entity
@Getter
@AllArgsConstructor
@NoArgsConstructor
@Table(name = "tbl_match")
public class Match {

    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Id
    private Long id;
    private String title;
    private LocalDateTime matchDate;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    @ManyToOne
    private Team homeTime;

    @ManyToOne
    private Team awayTime;

    @ManyToOne
    private Venue venue;
}