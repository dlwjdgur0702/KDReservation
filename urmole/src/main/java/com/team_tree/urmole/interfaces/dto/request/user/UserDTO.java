package com.team_tree.urmole.interfaces.dto.request.user;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;


public class UserDTO { //request, 가입 및 정보 수정

@Getter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public static class UserRegister {   //일반 회원 등록

    @NotBlank(message = "이메일은 필수 입력 항목입니다.")
    @Email(message = "이메일 형식이 올바르지 않습니다.")
    private String email;

    @NotBlank(message = "비밀번호는 필수 입력 항목입니다.")
    private String password;

    @NotBlank(message = "성함은 필수 입력 항목입니다.")
    private String name;
}

@Getter
@NoArgsConstructor
@AllArgsConstructor
public static class OauthLogin { //소셜 로그인 전용 DTO

    @NotBlank
    private String provider; //naver, kakao, google 등

    @NotBlank
    private String providerId; //oauth 가입 Id, 소셜 서비스에서 제공하는 고유 식별자

    @Email
    private String email; //소셜에서 받아옴
    private String name;

}

@Getter
@NoArgsConstructor
@AllArgsConstructor
public static class UserUpdate {

    private String name;
    private String email;
    private String phone;


}



    
}
