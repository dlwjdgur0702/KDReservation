package com.team_tree.urmole.global.error.exception;

import com.team_tree.urmole.global.error.code.ErrorCode;
import com.team_tree.urmole.global.error.code.impl.KafkaErrorCode;

import lombok.Getter;

@Getter
public class KafkaRuntimeException extends RuntimeException {
    private final ErrorCode errorCode;

    public KafkaRuntimeException(KafkaErrorCode errorCode) {
        super(errorCode.getMessage());
        this.errorCode = errorCode;
    }

    public static KafkaRuntimeException KAFKA_CONNECTION_ERROR() {
        return new KafkaRuntimeException(KafkaErrorCode.KAFKA_CONNECTION_ERROR);
    }

    public static KafkaRuntimeException KAFKA_SEND_ERROR() {
        return new KafkaRuntimeException(KafkaErrorCode.KAFKA_SEND_ERROR);
    }

    public static KafkaRuntimeException KAFKA_RECEIVE_ERROR() {
        return new KafkaRuntimeException(KafkaErrorCode.KAFKA_RECEIVE_ERROR);
    }

    public static KafkaRuntimeException KAFKA_UNKNOWN_ERROR() {
        return new KafkaRuntimeException(KafkaErrorCode.KAFKA_UNKNOWN_ERROR);
    }
}
