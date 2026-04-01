package com.team_tree.urmole.interfaces.dto.request.auth;

import com.google.gson.annotations.SerializedName;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class GoogleUserInfo {

    private String sub; //구글의 사용자 ID

    private String email;

    private String name;

    private String picture;

    @SerializedName("email_verified")
    private boolean emailVerified;

}
