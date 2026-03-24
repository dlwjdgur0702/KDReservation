package com.team_tree.urmole.domain.seat.model;

import java.time.LocalDateTime;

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

    private Integer colX;

    private Integer rowY;

    private boolean hasViewpoint;

    private SeatType seatType;

    private SeatSection section;

    @Builder.Default
    private LocalDateTime createdAt = LocalDateTime.now();

    @Builder.Default
    private LocalDateTime updatedAt = LocalDateTime.now();

    // 좌석 뷰 나중에 추가

    public static Seat fromEntity(SeatEntity entity) {
        return Seat.builder()
                .id(entity.getId())
                .rowName(entity.getRowName())
                .seatNumber(entity.getSeatNumber())
                .seatType(entity.getSeatType())
                .colX(entity.getColX())
                .rowY(entity.getRowY())
                .section(SeatSection.fromEntity(entity.getSection()))
                .createdAt(entity.getCreatedAt() != null ? entity.getCreatedAt() : LocalDateTime.now())
                .updatedAt(entity.getUpdatedAt() != null ? entity.getUpdatedAt() : LocalDateTime.now())
                .build();
    }
}