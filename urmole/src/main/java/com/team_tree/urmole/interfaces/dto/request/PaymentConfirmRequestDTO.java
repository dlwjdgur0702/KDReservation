package com.team_tree.urmole.interfaces.dto.request;

import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@NoArgsConstructor
public class PaymentConfirmRequestDTO {

    private String impUid;
    private String payMethod;
    
}
