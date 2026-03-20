package com.team_tree.urmole.interfaces.dto.request.auth;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

/**
 * 관리자 로그인 요청 (임시 토큰 사용)
 */
@Data
public class AdminLoginRequest {

    @NotBlank(message = "임시 토큰이 필요합니다.")
    private String tempToken;
}
