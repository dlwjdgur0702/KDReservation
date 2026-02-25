package com.team_tree.urmole.domain.user.model;

public enum Role {
    admin("ADMIN"),
    user("USER");

    private final String label;

    Role(String label) {
        this.label = label;
    }

    public String label() {
        return this.label;
    }
}
