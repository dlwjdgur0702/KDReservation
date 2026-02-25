package com.team_tree.urmole.domain.seat.model;

import com.team_tree.urmole.domain.performance.model.Venue;

import jakarta.persistence.Entity;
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
public class SeatSection {
    private Long id;

    private String name;

    private String floor;

    private Number priceMultiplier;

    @ManyToOne
    private Venue venue;
}