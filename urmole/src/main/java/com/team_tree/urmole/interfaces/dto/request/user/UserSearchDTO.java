package com.team_tree.urmole.interfaces.dto.request.user;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UserSearchDTO {
    private String keyword;
    

    private MenuOptions options;
    
    private String provider; //일반, 구글, 카카오

    private String status; //delFlag 추가

    public enum MenuOptions {
        EMAIL, NAME, PHONE
    }
}

