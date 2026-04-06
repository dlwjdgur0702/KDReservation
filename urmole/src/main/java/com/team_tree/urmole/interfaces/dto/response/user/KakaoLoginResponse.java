package com.team_tree.urmole.interfaces.dto.response.user;

import java.util.List;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;

@Data
@Builder
@AllArgsConstructor
public class KakaoLoginResponse {
    
    private String email;
    private String name;
    private boolean phoneVerified;
    private List<String> roles;
}
