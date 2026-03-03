package com.team_tree.urmole.interfaces.dto.request.user;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import jakarta.validation.constraints.NotBlank;


@Data
@NoArgsConstructor
@AllArgsConstructor
public class UsersUpdateDTO {

    @NotBlank(message="이름은 필수 입력 항목입니다.")
    private String name;

    //private String password;

    private String email;

    private String phone;


}
