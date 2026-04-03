package com.team_tree.urmole.domain.payment.model;

import com.fasterxml.jackson.annotation.JsonCreator;

import java.util.stream.Stream;

public enum PaymentStatus {
    ready("Ready"),             //결제 준비
    paid("Paid"),               //결제 완료
    refunded("Refunded"),       //환불 완료 
    cancelled("Cancelled"),     //취소 완료
    failed("Failed");           //결제 실패

    private final String label;

    PaymentStatus(String label) {
        this.label = label;
    }

    public String label() {
        return this.label;
    
    }

    @JsonCreator
    public static PaymentStatus parsing(String inputValue) {
        return Stream.of(PaymentStatus.values())
                .filter(status -> status.name().equalsIgnoreCase(inputValue))
                .findFirst()
                .orElse(null); // 혹은 에러를 던지도록 설정 가능
    }
}
