package com.team_tree.urmole.interfaces.dto.request.user;

import jakarta.validation.constraints.Email;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UsersResetPasswordReqDTO {
    private Long user_id;

    @Email
    private String email;
    // TODO: 패스워드 유효성 검사.
    private String password;
    private String password2;
}
