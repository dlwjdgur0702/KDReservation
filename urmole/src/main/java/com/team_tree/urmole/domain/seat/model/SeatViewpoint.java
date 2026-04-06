package com.team_tree.urmole.domain.seat.model;

import java.time.LocalDateTime;

import com.team_tree.urmole.domain.common.model.Image;
import com.team_tree.urmole.infrastructure.persistence.entity.SeatViewpointEntity;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SeatViewpoint {
    private Long id;

    private Image image;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;

    public static SeatViewpoint fromEntity(SeatViewpointEntity entity) {
        return SeatViewpoint.builder()
                .id(entity.getId())
                .image(Image.fromEntity(entity.getImage()))
                .createdAt(entity.getCreatedAt())
                .updatedAt(entity.getUpdatedAt())
                .build();
    }
}
