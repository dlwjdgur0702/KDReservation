package com.team_tree.urmole.global.error.controller;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import com.team_tree.urmole.domain.match.exception.MatchRuntimeException;
import com.team_tree.urmole.domain.match.exception.MatchScheduleRuntimeException;
import com.team_tree.urmole.domain.seat.exception.SeatRuntimeException;
import com.team_tree.urmole.domain.team.exception.TeamRuntimeException;
import com.team_tree.urmole.domain.user.exception.UsersRuntimeException;
import com.team_tree.urmole.global.common.dto.ErrorResponseDTO;
import com.team_tree.urmole.global.error.exception.BusinessException;
import com.team_tree.urmole.global.error.exception.CustomCookieException;
import com.team_tree.urmole.global.error.exception.CustomJWTException;
import com.team_tree.urmole.global.error.exception.GlobalRuntimeException;
import com.team_tree.urmole.global.error.exception.KafkaRuntimeException;
import com.team_tree.urmole.global.error.exception.RedisRuntimeException;

@RestControllerAdvice
public class GlobalControllerAdvice {
    @ExceptionHandler(TeamRuntimeException.class)
    public ResponseEntity<ErrorResponseDTO> handleTeamRuntimeException(TeamRuntimeException e) {
        ErrorResponseDTO response = ErrorResponseDTO.builder()
                .status(e.getErrorCode().getStatus().value())
                .message(e.getErrorCode().getMessage())
                .timestamp(java.time.LocalDateTime.now())
                .build();
        return ResponseEntity.status(e.getErrorCode().getStatus()).body(response);
    }

    @ExceptionHandler(MatchScheduleRuntimeException.class)
    public ResponseEntity<ErrorResponseDTO> handleMatchRuntimeException(MatchScheduleRuntimeException e) {
        ErrorResponseDTO response = ErrorResponseDTO.builder()
                .status(e.getErrorCode().getStatus().value())
                .message(e.getErrorCode().getMessage())
                .timestamp(java.time.LocalDateTime.now())
                .build();
        return ResponseEntity.status(e.getErrorCode().getStatus()).body(response);
    }

    @ExceptionHandler(MatchRuntimeException.class)
    public ResponseEntity<ErrorResponseDTO> handleMatchRuntimeException(MatchRuntimeException e) {
        ErrorResponseDTO response = ErrorResponseDTO.builder()
                .status(e.getErrorCode().getStatus().value())
                .message(e.getErrorCode().getMessage())
                .timestamp(java.time.LocalDateTime.now())
                .build();
        return ResponseEntity.status(e.getErrorCode().getStatus()).body(response);
    }

    @ExceptionHandler(SeatRuntimeException.class)
    public ResponseEntity<ErrorResponseDTO> handleSeatRuntimeException(SeatRuntimeException e) {
        ErrorResponseDTO response = ErrorResponseDTO.builder()
                .status(e.getErrorCode().getStatus().value())
                .message(e.getErrorCode().getMessage())
                .timestamp(java.time.LocalDateTime.now())
                .build();
        return ResponseEntity.status(e.getErrorCode().getStatus()).body(response);
    }

    @ExceptionHandler(UsersRuntimeException.class)
    public ResponseEntity<ErrorResponseDTO> handleUsersRuntimeException(UsersRuntimeException e) {
        ErrorResponseDTO response = ErrorResponseDTO.builder()
                .status(e.getErrorCode().getStatus().value())
                .message(e.getErrorCode().getMessage())
                .timestamp(java.time.LocalDateTime.now())
                .build();
        return ResponseEntity.status(e.getErrorCode().getStatus()).body(response);
    }

    @ExceptionHandler(RedisRuntimeException.class)
    public ResponseEntity<ErrorResponseDTO> handleRedisException(RedisRuntimeException e) {
        ErrorResponseDTO response = ErrorResponseDTO.builder()
                .status(e.getErrorCode().getStatus().value())
                .message(e.getErrorCode().getMessage())
                .timestamp(java.time.LocalDateTime.now())
                .build();
        return ResponseEntity.status(e.getErrorCode().getStatus()).body(response);
    }

    @ExceptionHandler(KafkaRuntimeException.class)
    public ResponseEntity<ErrorResponseDTO> handleKafkaException(KafkaRuntimeException e) {
        ErrorResponseDTO response = ErrorResponseDTO.builder()
                .status(e.getErrorCode().getStatus().value())
                .message(e.getErrorCode().getMessage())
                .timestamp(java.time.LocalDateTime.now())
                .build();
        return ResponseEntity.status(e.getErrorCode().getStatus()).body(response);
    }

    @ExceptionHandler(BusinessException.class)
    public ResponseEntity<ErrorResponseDTO> handleBusinessException(BusinessException e) {
        ErrorResponseDTO response = ErrorResponseDTO.builder()
                .status(e.getErrorCode().getStatus().value())
                .message(e.getErrorCode().getMessage())
                .timestamp(java.time.LocalDateTime.now())
                .build();
        return ResponseEntity.status(e.getErrorCode().getStatus()).body(response);
    }

    @ExceptionHandler(GlobalRuntimeException.class)
    public ResponseEntity<ErrorResponseDTO> handleGlobalException(GlobalRuntimeException e) {
        ErrorResponseDTO response = ErrorResponseDTO.builder()
                .status(e.getErrorCode().getStatus().value())
                .message(e.getErrorCode().getMessage())
                .timestamp(java.time.LocalDateTime.now())
                .build();
        return ResponseEntity.status(e.getErrorCode().getStatus()).body(response);
    }

    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<ErrorResponseDTO> handleIllegalArgumentException(IllegalArgumentException e) {
        ErrorResponseDTO response = ErrorResponseDTO.builder()
                .status(404)
                .message(e.getMessage())
                .timestamp(java.time.LocalDateTime.now())
                .build();
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
    }

    @ExceptionHandler(CustomCookieException.class)
    public ResponseEntity<ErrorResponseDTO> handleCookieException(CustomCookieException e) {
        ErrorResponseDTO response = ErrorResponseDTO.builder()
                .status(e.getErrorCode().getStatus().value())
                .message("Cookie Error")
                .errorCode(e.getErrorCode().getMessage())
                .timestamp(java.time.LocalDateTime.now())
                .build();
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
    }

    @ExceptionHandler(CustomJWTException.class)
    public ResponseEntity<ErrorResponseDTO> handleJwtException(CustomJWTException e) {
        ErrorResponseDTO response = ErrorResponseDTO.builder()
                .status(e.getErrorCode().getStatus().value())
                .message("JWT Error")
                .errorCode(e.getErrorCode().getMessage())
                .timestamp(java.time.LocalDateTime.now())
                .build();
        return ResponseEntity.status(e.getErrorCode().getStatus()).body(response);
    }
    
    @ExceptionHandler(RuntimeException.class)
    public ResponseEntity<ErrorResponseDTO> handleBusinessException(RuntimeException e) {
        ErrorResponseDTO response = ErrorResponseDTO.builder()
                .status(404)
                .message("Runtime Error")
                .errorCode(e.getLocalizedMessage())
                .timestamp(java.time.LocalDateTime.now())
                .build();
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<ErrorResponseDTO> handleException(Exception e) {
        ErrorResponseDTO response = ErrorResponseDTO.builder()
                .status(HttpStatus.INTERNAL_SERVER_ERROR.value())
                .message("Internal Server Error")
                .errorCode(e.getMessage())
                .timestamp(java.time.LocalDateTime.now())
                .build();
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
    }
}
