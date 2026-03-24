package com.team_tree.urmole.interfaces.dto.request.auth;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

/**
 * 관리자 로그인 요청 (임시 토큰 사용)
 */
@Data
public class AdminLoginRequest {
    @NotBlank(message = "이메일이 필요합니다.")
    private String email;

    @NotBlank(message = "비밀번호가 필요합니다.")
    private String password;
}
