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
public class UsersSearPasswordReqDTO {

    @Email
    private String email;
    //이 메일 주소로 비번 바꾸게 링크 보내줘!라고 요청
    
}
