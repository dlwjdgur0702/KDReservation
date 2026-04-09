package com.team_tree.urmole.domain.seat.model;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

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

    private String properName;

    private String floor;

    private Double priceMultiplier;

    private Integer price;

    private Integer capacity;

    private SeatSectionStatus status;

    private String color;

    private String sectionLayout;

    @Builder.Default
    private SeatStartDirection seatStartDirection = SeatStartDirection.LEFT;

    @Builder.Default
    private List<Seat> seats = new ArrayList<>();

    @Builder.Default
    private LocalDateTime createdAt = LocalDateTime.now();
    @Builder.Default
    private LocalDateTime updatedAt = LocalDateTime.now();

    private Stadium stadium;

    /*
     * 좌석들은 등록되지 않음.
    */
    public static SeatSection fromEntity(SeatSectionEntity entity) {
        return SeatSection.builder()
                .id(entity.getId())
                .name(entity.getName())
                .properName(entity.getProperName())
                .floor(entity.getFloor())
                .priceMultiplier(entity.getPriceMultiplier())
                .price(entity.getPrice())
                .capacity(entity.getCapacity())
                .color(entity.getColor())
                .sectionLayout(entity.getSectionLayout())
                .seatStartDirection(entity.getSeatStartDirection())
                .status(entity.getStatus())
                .createdAt(entity.getCreatedAt())
                .updatedAt(entity.getUpdatedAt())
                .stadium(Stadium.fromEntity(entity.getStadium()))
                .build();
    }
}