package com.team_tree.urmole.domain.seat.model;

import com.fasterxml.jackson.annotation.JsonCreator;
import java.util.stream.Stream;

public enum SeatSectionStatus {

    available("Available"), //정상
    construction("Construction");       //공사 중
        
    private final String label;

    SeatSectionStatus(String label) {
        this.label = label;
    }

    public String label() {
        return this.label;
    }

    // [핵심] JSON 데이터를 Enum으로 변환할 때 대소문자를 무시하는 로직
    @JsonCreator
    public static SeatSectionStatus parsing(String inputValue) {
        return Stream.of(SeatSectionStatus.values())
                .filter(status -> status.name().equalsIgnoreCase(inputValue))
                .findFirst()
                .orElse(null);
    }
    
}
