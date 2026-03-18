package com.team_tree.urmole.domain.seat.model;

import com.team_tree.urmole.infrastructure.persistence.entity.MatchScheduleEntity;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Entity
@Getter
@AllArgsConstructor
@NoArgsConstructor
@Table
public class Seat {
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Id
    private Long id;
    private String rowName;

    private Integer seatNumber;

    private Integer price;

    private SeatStatus seatStatus;

    private Integer version;
    
    @ManyToOne
    private MatchScheduleEntity schedule;

    @ManyToOne
    private SeatSection section;
}