package com.team_tree.urmole.infrastructure.persistence.entity;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import com.team_tree.urmole.domain.seat.model.SeatSectionStatus;
import com.team_tree.urmole.domain.seat.model.SeatStartDirection;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EntityListeners;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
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
    private String properName;
    
    private String floor;

    private Double priceMultiplier;

    private Integer price;

    private Integer capacity;

    @Enumerated(EnumType.STRING)
    private SeatSectionStatus status;

    private String color;

    @CreatedDate
    @Column(updatable = false)
    private LocalDateTime createdAt;

    @LastModifiedDate
    private LocalDateTime updatedAt;

    @Enumerated(EnumType.STRING)
    private SeatStartDirection seatStartDirection;

    @ManyToOne
    private StadiumEntity stadium;

    @OneToMany(mappedBy = "section")
    @Builder.Default
    private List<SeatEntity> seats = new ArrayList<>();

    @Column(name = "section_layout", columnDefinition = "LONGTEXT")
    private String sectionLayout;

    public void updateSectionLayout(String sectionLayout) {
        this.sectionLayout = sectionLayout;
    }
}
