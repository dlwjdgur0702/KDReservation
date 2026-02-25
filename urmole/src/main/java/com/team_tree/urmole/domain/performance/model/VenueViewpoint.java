package com.team_tree.urmole.domain.performance.model;

import com.team_tree.urmole.domain.seat.model.Seat;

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
public class VenueViewpoint {
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Id
    private Long id;

    private String image_url;

    private boolean interruptedSight;

    @ManyToOne
    private Seat seats;

    @ManyToOne
    private Venue venue;
}