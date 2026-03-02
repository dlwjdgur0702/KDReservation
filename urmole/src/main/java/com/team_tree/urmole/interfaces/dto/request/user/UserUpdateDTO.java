package com.team_tree.urmole.interfaces.dto.request.user;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

public class UserUpdateDTO {

@Data
@NoArgsConstructor
@AllArgsConstructor
public static class UserUpdate {

    //@NotBlank(message="이름은 필수 입력 항목입니다.")
    private String name;

    private String password;

    private String email;

    private String phone;


}

}
