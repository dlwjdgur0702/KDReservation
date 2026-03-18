package com.team_tree.urmole.domain.seat.model;

import java.time.LocalDateTime;

import com.team_tree.urmole.infrastructure.persistence.entity.MatchScheduleEntity;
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

    private SeatStatus seatStatus;

    private Integer version;

    private MatchScheduleEntity schedule;

    private SeatSection section;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;

    // 좌석 뷰 나중에 추가

    public static Seat fromEntity(SeatEntity entity) {
        return Seat.builder()
                .id(entity.getId())
                .rowName(entity.getRowName())
                .seatNumber(entity.getSeatNumber())
                .seatStatus(entity.getSeatStatus())
                .section(SeatSection.fromEntity(entity.getSection()))
                .version(entity.getVersion())
                .createdAt(entity.getCreatedAt())
                .updatedAt(entity.getUpdatedAt())
                .build();
    }
}