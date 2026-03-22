package com.team_tree.urmole.interfaces.dto.request.auth;

import lombok.Data;

/**
 * 인증 코드 검증 요청
 */
@Data
public class VerifyCodeRequest {
    private String code;
}
