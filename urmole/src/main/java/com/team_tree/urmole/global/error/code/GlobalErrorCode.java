package com.team_tree.urmole.global.error.code;

import org.springframework.http.HttpStatus;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public enum GlobalErrorCode implements ErrorCode {
    NO_FILES(HttpStatus.BAD_REQUEST, "No Files Uploaded"),
    NO_ID(HttpStatus.NOT_FOUND, "No Id Input, Check the Id"),
    EMPTY_LIST(HttpStatus.NOT_FOUND, "List is Empty"),
    ENTITY_NOT_FOUND(HttpStatus.NOT_FOUND, "No Data Found in Database, Check the Id"),
    DEL_FLAG_ON(HttpStatus.BAD_REQUEST, "Delete Flag is On, Can not Access"),
    NOT_ENOUGH_PARAMETERS(HttpStatus.BAD_REQUEST, "Not Enough Parameters, Check the Request Body");

    private final HttpStatus status;
    private final String message;
}
