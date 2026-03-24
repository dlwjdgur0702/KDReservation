package com.team_tree.urmole.domain.stadium.model;

import com.fasterxml.jackson.annotation.JsonCreator;

import lombok.Getter;
import java.util.stream.Stream;

@Getter
public enum StadiumType {
    primary("Primary"),
    secondary("Secondary");

    private final String label;

    StadiumType(String label) {
        this.label = label;
    }

    // 역직렬화(JSON이 Enum으로 들어올 때) 대소문자 무시 로직
    @JsonCreator
    public static StadiumType parsing(String inputValue) {
        return Stream.of(StadiumType.values())
                .filter(status -> status.name().equalsIgnoreCase(inputValue))
                .findFirst()
                .orElse(null);
    }
}