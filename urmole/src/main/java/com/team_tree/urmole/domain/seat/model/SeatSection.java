package com.team_tree.urmole.domain.seat.model;

import java.time.LocalDateTime;

import com.team_tree.urmole.domain.stadium.model.Stadium;
import com.team_tree.urmole.infrastructure.persistence.entity.SeatSectionEntity;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class SeatSection {
    private Long id;

    private String name;

    private Integer number;

    private String floor;

    private Double priceMultiplier;

    private Integer price;

    private Integer capacity;

    private SeatSectionStatus status;

    private String color;

    private String seatLayout;

    @Builder.Default
    private LocalDateTime createdAt = LocalDateTime.now();
    @Builder.Default
    private LocalDateTime updatedAt = LocalDateTime.now();

    private Stadium stadium;

    public static SeatSection fromEntity(SeatSectionEntity entity) {
        return SeatSection.builder()
                .id(entity.getId())
                .name(entity.getName())
                .number(entity.getNumber())
                .floor(entity.getFloor())
                .priceMultiplier(entity.getPriceMultiplier())
                .price(entity.getPrice())
                .color(entity.getColor())
                .seatLayout(entity.getSeatLayout())
                .status(entity.getStatus())
                .createdAt(entity.getCreatedAt())
                .updatedAt(entity.getUpdatedAt())
                .stadium(Stadium.fromEntity(entity.getStadium()))
                .build();
    }
}