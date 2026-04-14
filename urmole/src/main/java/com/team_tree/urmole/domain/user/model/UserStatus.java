package com.team_tree.urmole.domain.user.model;

import lombok.Getter;

@Getter
public enum UserStatus {
    ACTIVE("활동"),
    DORMANT("휴면"),
    WITHDRAWN("탈퇴");

    private final String description;

    UserStatus(String description) {
        this.description = description;
    }
}
