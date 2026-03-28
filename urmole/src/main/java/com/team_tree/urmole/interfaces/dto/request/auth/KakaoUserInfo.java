package com.team_tree.urmole.interfaces.dto.request.auth;

import java.time.LocalDateTime;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.google.gson.annotations.SerializedName;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class KakaoUserInfo {
    private Long id;
    
    @SerializedName("kakao_account")
    private Account kakaoAccount;

    @Data
    @AllArgsConstructor
    @NoArgsConstructor
    public static class Account {
        private Profile profile;
        @SerializedName("has_email")
        private Boolean hasEmail;
        private String email;
    }

    @Data
    @AllArgsConstructor
    @NoArgsConstructor
    public static class Profile {
        private String nickname;
        @SerializedName("thumbnail_image_url")
        private String thumbnailImageUrl;
        @SerializedName("profile_image_url")
        private String profileImageUrl;
    }
}
