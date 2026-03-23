package com.team_tree.urmole.infrastructure.persistence.entity;

import java.time.LocalDateTime;

import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import com.team_tree.urmole.domain.seat.model.SeatType;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EntityListeners;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Data
@AllArgsConstructor
@NoArgsConstructor
@Table(name = "tbl_seat", uniqueConstraints = {
    @UniqueConstraint(
        name = "uk_section_row_number",
        columnNames = {"section_id", "rowName", "seatNumber"}           //"구역 + 열 이름 + 좌석 번호" 이 세 가지 조합은 유일해야 한다는 제약 조건
    )
})
@Builder
@EntityListeners(AuditingEntityListener.class)
public class SeatEntity {
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Id
    private Long id;
    private String rowName;

    private Integer seatNumber;

    private boolean hasViewpoint;

    // 좌석을 좌표형식으로 나타내기 위한 필드명
    @Column(name = "col_x")
    private Integer colX;

    @Column(name = "row_y")
    private Integer rowY;

    @Enumerated(EnumType.STRING)
    private SeatType seatType;

    @ManyToOne
    private SeatSectionEntity section;
    
    @CreatedDate
    @Column(updatable = false)
    private LocalDateTime createdAt;

    @LastModifiedDate
    private LocalDateTime updatedAt;

}
