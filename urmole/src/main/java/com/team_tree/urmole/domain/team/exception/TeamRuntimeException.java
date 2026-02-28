package com.team_tree.urmole.domain.team.exception;


public class TeamRuntimeException extends RuntimeException {
    public TeamRuntimeException(String message) {
        super(message);
    }

    public static TeamRuntimeException noEntityInDatabase() {
        return new TeamRuntimeException("can not find Team in Database");
    }

    public static TeamRuntimeException noId() {
        return new TeamRuntimeException("no Id Found");
    }

    public static TeamRuntimeException initError() {
        return new TeamRuntimeException("initializing Error");
    }
}
