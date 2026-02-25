package com.team_tree.urmole.domain.seat.model;

public enum SeatStatus {
    vacant("Vacant"),
    booking("Booking"),
    booked("Booked");

    private final String label;

    SeatStatus(String label) {
        this.label = label;
    }

    public String label() {
        return this.label;
    }
}
