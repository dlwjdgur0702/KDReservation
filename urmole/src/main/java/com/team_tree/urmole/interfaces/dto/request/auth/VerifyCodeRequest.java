package com.team_tree.urmole.interfaces.dto.request.auth;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

/**
 * 인증 코드 검증 요청
 */
@Data
public class VerifyCodeRequest {
    @NotBlank(message = "토큰이 필요합니다.")
    private String token;
}
