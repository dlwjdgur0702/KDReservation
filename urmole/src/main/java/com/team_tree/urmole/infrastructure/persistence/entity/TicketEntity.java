package com.team_tree.urmole.infrastructure.persistence.entity;

import java.time.LocalDateTime;

import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedDate;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Entity
@AllArgsConstructor
@NoArgsConstructor
@Getter
@Builder
@Table(name = "tbl_ticket")
public class TicketEntity {
    @Id
    private String id;

    @ManyToOne
    private ScheduleSeatEntity scheduleSeat;

    @Column(unique = true, length = 1000)
    private String verifyToken;

    @CreatedDate
    @Column(updatable = false)
    @Builder.Default
    private final LocalDateTime createdAt = LocalDateTime.now();

    @LastModifiedDate
    @Builder.Default
    private final LocalDateTime updatedAt = LocalDateTime.now();

    public void setVerifyToken(String verifyToken) {
        this.verifyToken = verifyToken;
    }
}
