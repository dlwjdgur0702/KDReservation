package com.team_tree.urmole.infrastructure.persistence.entity;

import java.time.LocalDateTime;

import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedDate;

import com.team_tree.urmole.domain.match.model.MatchScheduleStatus;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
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
public class MatchScheduleEntity {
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
    private MatchEntity match;

    @Builder.Default
    private boolean delFlag = false;

    @Enumerated(EnumType.STRING)
    @Builder.Default
    private MatchScheduleStatus status = MatchScheduleStatus.playBefore;

    public void setDelFlag() {
        this.delFlag = true;
    }

    public void updateTitle(String title) {
        this.title = title;
    }

    public void updateMatch(MatchEntity match) {
        this.match = match;
    }

    public void updateMatchDate(LocalDateTime matchDate) {
        this.matchDate = matchDate;
    }

    public void updateStatus(MatchScheduleStatus status) {
        this.status = status;
    }
}