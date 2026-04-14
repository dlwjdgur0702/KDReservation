package com.team_tree.urmole.interfaces.dto.request;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PaymentConfirmRequestDTO {

    private String impUid;
    private String payMethod;
    private String merchantUid; // 예약 코드(Reservation Code) 전달용 필드 추가
    private Long userId; // 유저 아이디 필드 추가
    
}
