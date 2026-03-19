package com.team_tree.urmole.global.error.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import com.team_tree.urmole.global.common.dto.ErrorResponseDTO;

@RestControllerAdvice
public class ValidationControllerAdvice {

     @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ErrorResponseDTO> handleSeatRuntimeException(MethodArgumentNotValidException e) {
        ErrorResponseDTO response = ErrorResponseDTO.builder()
                .status(e.getStatusCode().value())
                .message(e.getBindingResult().getAllErrors().get(0).getDefaultMessage())
                .timestamp(java.time.LocalDateTime.now())
                .build();
        return ResponseEntity.status(e.getStatusCode().value()).body(response);
    } //MethodArgumentNotValidException 처리    

    
    
}
