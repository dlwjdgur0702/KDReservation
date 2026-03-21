package com.team_tree.urmole.domain.user.model;


import lombok.Getter;

@Getter
public enum Role {
    admin("ADMIN"), //관리자
    user("USER");   //사용자

    private final String label;

    Role(String label) {
        this.label = label;
    }

    public String label() {
        return this.label;
    }
}
