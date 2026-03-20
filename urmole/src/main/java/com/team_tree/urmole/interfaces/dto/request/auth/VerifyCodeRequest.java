package com.team_tree.urmole.interfaces.dto.request.auth;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Data;

/**
 * 인증 코드 검증 요청
 */
@Data
public class VerifyCodeRequest {

    private String email;
    private String phoneNumber;

    @NotBlank(message = "인증 방법을 선택해주세요.")
    @Pattern(regexp = "EMAIL|SMS", message = "올바른 인증 방법이 아닙니다.")
    private String method;

    @Size(min = 6, max = 6, message = "6자리 숫자로 입력해주세요.")
    @Pattern(regexp = "^\\d{6}$", message = "숫자만 입력 가능합니다.")
    private String code;
}
