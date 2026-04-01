package com.team_tree.urmole.domain.seat.model;

import java.time.LocalDateTime;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.team_tree.urmole.infrastructure.persistence.entity.SeatEntity;
import com.team_tree.urmole.interfaces.dto.request.seat.SeatDTO;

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

    @JsonProperty("hasViewpoint")
    private boolean hasViewpoint;

    @JsonProperty("obstructed")
    private boolean obstructed;

    private String viewImage;

    private SeatType seatType;

    private SeatSection section;

    @Builder.Default
    private LocalDateTime createdAt = LocalDateTime.now();

    @Builder.Default
    private LocalDateTime updatedAt = LocalDateTime.now();

    // 좌석 뷰 나중에 추가

    public static Seat fromEntity(SeatEntity entity) {

        System.out.println("--- 디버깅 시작 ---");
        System.out.println("좌석 ID: " + entity.getId());
        System.out.println("Viewpoints 리스트 존재 여부: " + (entity.getViewpoints() != null));

        if (entity.getViewpoints() != null) {
            System.out.println("리스트 사이즈: " + entity.getViewpoints().size());
            if (!entity.getViewpoints().isEmpty()) {
                // 2. 실제 첫 번째 객체의 URL 값이 들어있는지 확인
                System.out.println("첫 번째 URL 값: " + entity.getViewpoints().get(0).getImage_url());
            }
        }
        System.out.println("--- 디버깅 종료 ---");

        String imageUrl = null;
        if (entity.getViewpoints() != null && !entity.getViewpoints().isEmpty()) {
            imageUrl = entity.getViewpoints().get(0).getImage_url();
        }

        return Seat.builder()
                .id(entity.getId())
                .rowName(entity.getRowName())
                .seatNumber(entity.getSeatNumber())
                .seatType(entity.getSeatType())
                .colX(entity.getColX())
                .rowY(entity.getRowY())
                .hasViewpoint(entity.isHasViewpoint())
                .obstructed(entity.isObstructed())
                .viewImage(imageUrl)
                .section(SeatSection.fromEntity(entity.getSection()))
                .createdAt(entity.getCreatedAt() != null ? entity.getCreatedAt() : LocalDateTime.now())
                .updatedAt(entity.getUpdatedAt() != null ? entity.getUpdatedAt() : LocalDateTime.now())
                .build();
    }

}