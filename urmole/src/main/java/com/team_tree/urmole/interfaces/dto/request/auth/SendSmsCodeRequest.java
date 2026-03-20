package com.team_tree.urmole.interfaces.dto.request.auth;

import jakarta.validation.constraints.Pattern;
import lombok.Data;

/**
 * SMS 인증 코드 발송 요청
 */
@Data
public class SendSmsCodeRequest {

    @Pattern(regexp = "^010\\d{8}$", message = "올바른 휴대폰 번호 형식이 아닙니다.")
    private String phoneNumber;
}
