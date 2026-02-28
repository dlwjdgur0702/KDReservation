package com.team_tree.urmole.global.error.handler;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import com.team_tree.urmole.domain.match.exception.MatchRuntimeException;
import com.team_tree.urmole.global.common.dto.ErrorResponseDTO;

@RestControllerAdvice("com.team_tree.urmole.interfaces.rest.match")
public class MatchControllerAdvice {

    @ExceptionHandler(MatchRuntimeException.class)
    public ResponseEntity<ErrorResponseDTO> handleMatchRuntimeException(MatchRuntimeException e) {
        ErrorResponseDTO response = ErrorResponseDTO.builder()
                .status(e.getErrorCode().getStatus().value())
                .message(e.getErrorCode().getMessage())
                .timestamp(java.time.LocalDateTime.now())
                .build();
        return ResponseEntity.status(e.getErrorCode().getStatus()).body(response);
    }
}
