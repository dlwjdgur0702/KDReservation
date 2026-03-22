package com.team_tree.urmole.interfaces.dto.request.auth;

import jakarta.validation.constraints.Email;
import lombok.Data;

/**
 * 이메일 인증 코드 발송 요청
 */
@Data
public class SendEmailCodeRequest {

    @Email(message = "올바른 이메일 형식이 아닙니다.")
    private String email;
}
