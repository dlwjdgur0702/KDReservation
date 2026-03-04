package com.team_tree.urmole.global.error.handler;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import com.team_tree.urmole.domain.match.exception.MatchRuntimeException;
import com.team_tree.urmole.domain.match_schedule.exception.MatchScheduleRuntimeException;
import com.team_tree.urmole.global.common.dto.ErrorResponseDTO;

@RestControllerAdvice("com.team_tree.urmole.interfaces.rest.match_schedule")
public class MatchScheduleControllerAdvice {
    @ExceptionHandler(MatchScheduleRuntimeException.class)
    public ResponseEntity<ErrorResponseDTO> handleMatchRuntimeException(MatchScheduleRuntimeException e) {
        ErrorResponseDTO response = ErrorResponseDTO.builder()
                .status(e.getErrorCode().getStatus().value())
                .message(e.getErrorCode().getMessage())
                .timestamp(java.time.LocalDateTime.now())
                .build();
        return ResponseEntity.status(e.getErrorCode().getStatus()).body(response);
    }
}
