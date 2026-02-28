package com.team_tree.urmole.domain.match.exception;


public class MatchMapperException extends RuntimeException {
    public MatchMapperException(String message) {
        super(message);
    }

    public static MatchMapperException debug() {
        return new MatchMapperException("Match 또는 DTO 변환에 실패했씀");
    }
}
