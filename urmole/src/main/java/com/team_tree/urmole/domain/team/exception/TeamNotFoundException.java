package com.team_tree.urmole.domain.team.exception;


public class TeamNotFoundException extends RuntimeException {
    public TeamNotFoundException(String message) {
        super(message);
    }

    public static TeamNotFoundException defaults() {
        return new TeamNotFoundException("can not find Team in Database");
    }
}
