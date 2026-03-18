package com.team_tree.urmole.interfaces.dto.request.user;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class PhoneVerificationDTO { //핸드폰 인증
    private String phone;

    private boolean isVerified;
    
}