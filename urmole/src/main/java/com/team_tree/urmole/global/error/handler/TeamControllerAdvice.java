package com.team_tree.urmole.global.error.handler;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import com.team_tree.urmole.domain.team.exception.TeamRuntimeException;
import com.team_tree.urmole.global.common.dto.ErrorResponseDTO;

@RestControllerAdvice("com.team_tree.urmole.interfaces.rest.team")
public class TeamControllerAdvice {

    @ExceptionHandler(TeamRuntimeException.class)
    public ResponseEntity<ErrorResponseDTO> handleTeamRuntimeException(TeamRuntimeException e) {
        ErrorResponseDTO response = ErrorResponseDTO.builder()
                .status(e.getErrorCode().getStatus().value())
                .message(e.getErrorCode().getMessage())
                .timestamp(java.time.LocalDateTime.now())
                .build();
        return ResponseEntity.status(e.getErrorCode().getStatus()).body(response);
    }
}
