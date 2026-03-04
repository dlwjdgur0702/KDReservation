package com.team_tree.urmole.domain.match_schedule.model;

import java.time.LocalDateTime;

import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedDate;

import com.team_tree.urmole.domain.match.model.Match;
import com.team_tree.urmole.interfaces.dto.response.match.MatchRespDTO;
import com.team_tree.urmole.interfaces.dto.response.match_schedule.MatchScheduleRespDTO;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;


@Entity
@Getter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Table(name = "tbl_match_schedule")
public class MatchSchedule {
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Id
    private Long id;

    private LocalDateTime matchDate;

    private String title;

    @CreatedDate
    @Column(updatable = false)
    private LocalDateTime createdAt;

    @LastModifiedDate
    private LocalDateTime updatedAt;

    @ManyToOne
    private Match match;

    @Builder.Default
    private boolean delFlag = false;

    public void deletion() {
        this.delFlag = true;
    }

    public void updateTitle(String title) {
        this.title = title;
    }

    public void updateMatch(Match match) {
        this.match = match;
    }

    public void updateMatchDate(LocalDateTime matchDate) {
        this.matchDate = matchDate;
    }
}