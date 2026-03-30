package com.team_tree.urmole.infrastructure.persistence.entity;

import java.time.LocalDateTime;

import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import com.team_tree.urmole.domain.seat.model.SeatSectionStatus;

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
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Entity
@Getter
@AllArgsConstructor
@NoArgsConstructor
@Table(name = "tbl_seat_section")
@Builder
@EntityListeners(AuditingEntityListener.class)
public class SeatSectionEntity {
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Id
    private Long id;

    private String name;

    /*
     * 구역을 쉽게 알아보기 위한 번호.
    */
    private Integer number;
    
    private String floor;

    private Double priceMultiplier;

    private Integer price;

    @Enumerated(EnumType.STRING)
    private SeatSectionStatus status;

    private String color;

    // TODO: add Section vector locations
    

    @CreatedDate
    @Column(updatable = false)
    private LocalDateTime createdAt;

    @LastModifiedDate
    private LocalDateTime updatedAt;

    @ManyToOne
    private StadiumEntity stadium;

    @Column(name = "seat_layout", columnDefinition = "LONGTEXT")
    private String seatLayout;

    public void updateSeatLayout(String seatLayout) {
        this.seatLayout = seatLayout;
    }
}
