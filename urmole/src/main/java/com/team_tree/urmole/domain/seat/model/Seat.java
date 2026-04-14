package com.team_tree.urmole.domain.seat.model;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

import com.team_tree.urmole.infrastructure.persistence.entity.SeatEntity;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class Seat {
    private Long id;

    private String rowName;

    private Integer seatNumber;

    private Boolean interruptedSight;

    private Integer colX;

    private Integer rowY;

    private SeatType seatType;

    private SeatSection section;

    @Builder.Default
    private LocalDateTime createdAt = LocalDateTime.now();

    @Builder.Default
    private LocalDateTime updatedAt = LocalDateTime.now();

    @Builder.Default
    private List<SeatViewpoint> viewpoints = new ArrayList<>();

    public static Seat fromEntity(SeatEntity entity) {
        return Seat.builder()
                .id(entity.getId())
                .rowName(entity.getRowName())
                .seatNumber(entity.getSeatNumber())
                .interruptedSight(entity.getInterruptedSight())
                .seatType(entity.getSeatType())
                .colX(entity.getColX())
                .rowY(entity.getRowY())                
                .section(SeatSection.fromEntity(entity.getSection()))
                .createdAt(entity.getCreatedAt() != null ? entity.getCreatedAt() : LocalDateTime.now())
                .updatedAt(entity.getUpdatedAt() != null ? entity.getUpdatedAt() : LocalDateTime.now())
                .viewpoints(entity.getViewpoints().stream().map(SeatViewpoint::fromEntity).toList())
                .build();
    }

    public static Seat safeFromEntity(SeatEntity entity) {
        return Seat.builder()
                .id(entity.getId())
                .rowName(entity.getRowName())
                .seatNumber(entity.getSeatNumber())
                .interruptedSight(entity.getInterruptedSight())
                .seatType(entity.getSeatType())
                .colX(entity.getColX())
                .rowY(entity.getRowY())
                .createdAt(entity.getCreatedAt() != null ? entity.getCreatedAt() : LocalDateTime.now())
                .updatedAt(entity.getUpdatedAt() != null ? entity.getUpdatedAt() : LocalDateTime.now())
                .build();
    }

}