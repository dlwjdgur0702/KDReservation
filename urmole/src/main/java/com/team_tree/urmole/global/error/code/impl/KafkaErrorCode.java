package com.team_tree.urmole.global.error.code.impl;

import org.springframework.http.HttpStatus;

import com.team_tree.urmole.global.error.code.ErrorCode;

import lombok.AllArgsConstructor;
import lombok.Getter;


@Getter
@AllArgsConstructor
public enum KafkaErrorCode implements ErrorCode {
    KAFKA_RECEIVE_ERROR(HttpStatus.INTERNAL_SERVER_ERROR, "Kafka receive error"),
    KAFKA_CONNECTION_ERROR(HttpStatus.INTERNAL_SERVER_ERROR, "Kafka connection error"),
    KAFKA_SEND_ERROR(HttpStatus.INTERNAL_SERVER_ERROR, "Kafka send error"),
    KAFKA_UNKNOWN_ERROR(HttpStatus.INTERNAL_SERVER_ERROR, "Unknown Kafka error");

    private final HttpStatus status;
    private final String message;
}
