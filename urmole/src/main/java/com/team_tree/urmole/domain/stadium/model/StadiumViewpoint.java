package com.team_tree.urmole.domain.stadium.model;

import java.time.LocalDateTime;

import com.team_tree.urmole.infrastructure.persistence.entity.SeatEntity;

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
@AllArgsConstructor
@NoArgsConstructor
@Builder
@Table(name = "tbl_stadium_viewpoint")
public class StadiumViewpoint {
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Id
    private Long id;

    private String image_url;

    private boolean interruptedSight;

    @ManyToOne
    private SeatEntity seat;

    private LocalDateTime created_at;

    private LocalDateTime updated_at;
}