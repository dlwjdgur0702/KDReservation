package com.team_tree.urmole.domain.seat.model;

<<<<<<< HEAD
import com.team_tree.urmole.infrastructure.persistence.entity.StadiumEntity;
=======
import java.time.LocalDateTime;

import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedDate;

import com.team_tree.urmole.domain.stadium.model.Stadium;
>>>>>>> ljh

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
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
@Table
@Builder
public class SeatSection {
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Id
    private Long id;

    private String name;

    private String floor;

    private Number priceMultiplier;

    private int price;

    private String status;
    
    @CreatedDate
    @Column(updatable = false)
    private LocalDateTime createdAt;

    @LastModifiedDate
    private LocalDateTime updatedAt;

    @ManyToOne
<<<<<<< HEAD
    private StadiumEntity venue;
=======
    private Stadium stadium;
>>>>>>> ljh
}