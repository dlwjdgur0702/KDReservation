package com.team_tree.urmole.domain.match.exception;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.ResponseStatus;

@ResponseStatus(value=HttpStatus.NOT_FOUND)
public class MatchNotFoundException extends RuntimeException {
    public MatchNotFoundException(String message) {
        super(message);
    }

    public static MatchNotFoundException noIdInRepository() {
        return new MatchNotFoundException("no id in repository");
    }
}
