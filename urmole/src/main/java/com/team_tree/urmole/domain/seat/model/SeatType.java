package com.team_tree.urmole.domain.seat.model;

import java.util.stream.Stream;

import com.fasterxml.jackson.annotation.JsonCreator;

public enum SeatType {
    
    regular("Regular"),     //좌석
    aisle("Aisle"),         //통로 / 복도
    pillar("Pillar"),       //기둥
    entrance("Entrance");   //출입구

    private final String label;

    SeatType(String label){
        this.label = label;
    }

    public String label(){
        return this.label;
    }

    // 역직렬화(JSON이 Enum으로 들어올 때) 대소문자 무시 로직
    @JsonCreator
    public static SeatType parsing(String inputValue){
        return Stream.of(SeatType.values())
                .filter(type -> type.name().equalsIgnoreCase(inputValue))
                .findFirst()
                .orElse(null); // 혹은 에러를 던지도록 설정 가능
    }
}
