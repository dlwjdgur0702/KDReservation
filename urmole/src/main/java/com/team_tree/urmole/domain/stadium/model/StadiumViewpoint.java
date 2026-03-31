package com.team_tree.urmole.domain.stadium.model;

import java.time.LocalDateTime;

import com.team_tree.urmole.infrastructure.persistence.entity.SeatEntity;
import com.team_tree.urmole.infrastructure.persistence.entity.StadiumViewpointEntity;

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

    @Builder.Default
    private LocalDateTime createdAt = LocalDateTime.now();
    @Builder.Default
    private LocalDateTime updatedAt = LocalDateTime.now();

    public static StadiumViewpoint fromEntity(StadiumViewpointEntity entity) {
        return StadiumViewpoint.builder()
                .id(entity.getId())
                .image_url(entity.getImage_url())
                .interruptedSight(entity.isInterruptedSight())
                .seat(entity.getSeat())
                .createdAt(entity.getCreated_at())
                .updatedAt(entity.getUpdated_at())
                .build();
    }

}