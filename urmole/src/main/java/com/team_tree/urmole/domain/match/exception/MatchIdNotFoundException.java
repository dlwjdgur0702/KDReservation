package com.team_tree.urmole.domain.match.exception;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.ResponseStatus;

@ResponseStatus(value=HttpStatus.NOT_FOUND)
public class MatchIdNotFoundException extends RuntimeException {
    public MatchIdNotFoundException(String message) {
        super(message);
    }

    public static MatchIdNotFoundException debug() {
        return new MatchIdNotFoundException("ID가 존재하지 않거나, 입력되지 않았거나, 컨트롤러에서 에러 발생.");
    }
}
