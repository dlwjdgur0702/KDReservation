package com.team_tree.urmole.domain.match.exception;

public class MatchRuntimeException extends RuntimeException {
    public MatchRuntimeException(String message) {
        super(message);
    }

    public static MatchRuntimeException noEntityInDatabase() {
        return new MatchRuntimeException("can not find Match in Database");
    }

    public static MatchRuntimeException noId() {
        return new MatchRuntimeException("no Id Found");
    }

    public static MatchRuntimeException initError() {
        return new MatchRuntimeException("initializing Error");
    }
}
