package com.team_tree.urmole.interfaces.dto.request.user;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class UserSearchDTO {
    private String email;

    private String name;

    private String phone;

    private String provider;

    private Boolean isDeleted;
}
