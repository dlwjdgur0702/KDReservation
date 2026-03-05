package com.team_tree.urmole.interfaces.dto.request.user;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import jakarta.validation.constraints.NotBlank;


@Data
@NoArgsConstructor
@AllArgsConstructor
public class UsersUpdateDTO {

    @NotBlank(message = "이름은 필수 입력 항목입니다.")
    private String name;

    @NotBlank(message = "비밀번호는 필수 입력 항목입니다.")
    private String password;

    private String email;

    private String phone;

    //User 엔티티의 id는 유지하도록 함
}
