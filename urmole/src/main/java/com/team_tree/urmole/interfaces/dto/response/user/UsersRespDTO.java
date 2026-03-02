package com.team_tree.urmole.interfaces.dto.response.user;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
@AllArgsConstructor
public class UsersRespDTO { //정보 조회

    private Long id;
    private String email;
    private String name;
    private String phone;
    //private Role role;

    
}
