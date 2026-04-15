package com.team_tree.urmole.interfaces.dto.request.user;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class UsersRegisterDTO { // 일반 회원 등록

    @NotBlank(message = "이름은 필수 입력 항목입니다.")
    private String name;

    @NotBlank(message = "이메일은 필수 입력 항목입니다.")
    @Email(message = "이메일 형식이 올바르지 않습니다.")
    private String email;

    @NotBlank(message = "번호는 필수 입력 항목입니다.")
    @Pattern(
        regexp = "^01(?:0|1|[6-9])-(?:\\d{3}|\\d{4})-\\d{4}$",
        message = "휴대폰 번호는 하이픈(-)을 포함한 올바른 형식이어야 합니다. (예: 010-1234-5678)")
    private String phone;

    @Pattern(regexp = "^(?=.*[A-Za-z])(?=.*\\d)(?=.*[$@$!%*#?&])[A-Za-z\\d$@$!%*#?&]{8,}$", message = "비밀번호는 8자 이상, 영문, 숫자, 특수문자를 포함해야 합니다.")
    @NotBlank(message = "비밀번호는 필수 입력 항목입니다.")
    private String password;

    @Pattern(regexp = "^(?=.*[A-Za-z])(?=.*\\d)(?=.*[$@$!%*#?&])[A-Za-z\\d$@$!%*#?&]{8,}$", message = "비밀번호는 8자 이상, 영문, 숫자, 특수문자를 포함해야 합니다.")
    @NotBlank(message = "비밀번호 확인은 필수 입력 항목입니다.")
    private String password2; // 비번 재확인

    @NotBlank(message = "본인인증이 필요합니다.")
    private String impUid; // 본인인증 완료 후 받은 impUid
    }
