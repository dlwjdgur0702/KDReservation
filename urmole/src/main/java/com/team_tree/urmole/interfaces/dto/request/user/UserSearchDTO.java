package com.team_tree.urmole.interfaces.dto.request.user;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class UserSearchDTO {
    private String keyword;
    
    private MenuOptions options;
    
    private String provider; //일반, 구글, 카카오

    private Boolean delFlag; //상태

    public enum MenuOptions {
        EMAIL, NAME, PHONE
    }
}
