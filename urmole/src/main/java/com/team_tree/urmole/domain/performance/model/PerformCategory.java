package com.team_tree.urmole.domain.performance.model;

public enum PerformCategory {
    sports("Sports"),
    concerts("Concerts"),
    musicals("Musicals");

    private final String label;

    PerformCategory(String label) {
        this.label = label;
    }

    public String label() {
        return this.label;
    }
}
