package com.team_tree.urmole.domain.reservation.model;

import com.fasterxml.jackson.annotation.JsonCreator;

import java.util.stream.Stream;

public enum ReservationStatus {

    pending("pending"),         //결제대기
    paid("Paid"),               //결제완료
    cancelled("Cancelled"),     //취소완료
    expired("Expired"),         //결제기간만료
    refunded("Refunded"),       //환불완료 
    failed("Failed");           //결제실패


    private final String label;

    ReservationStatus(String label) {
        this.label = label;
        }

    public String label() {
        return this.label;
    }

    @JsonCreator
    public static ReservationStatus parsing(String inputValue) {
        return Stream.of(ReservationStatus.values())
                .filter(status -> status.name().equalsIgnoreCase(inputValue))
                .findFirst()
                .orElse(null); // 혹은 에러를 던지도록 설정 가능
    }

    
}
