package com.team_tree.urmole.interfaces.dto.response.user;

import java.time.LocalDateTime;

import com.team_tree.urmole.domain.user.model.UserStatus;
import com.team_tree.urmole.domain.user.model.Users;

import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class UserDetailResponseDTO {
    private Long id;
    private String email;
    private String name;
    private String phone;
    private String provider;
    private String status;
    private Boolean phoneVerified;
    private LocalDateTime createdAt;


    //나중에 추가할 결제 내역

    public static UserDetailResponseDTO from(Users user) {
        return UserDetailResponseDTO.builder()
            .id(user.getId())
            .email(user.getEmail())
            .name(user.getName())
            .phone(user.getPhone()) 
            .provider(user.getProvider())
            .phoneVerified(user.isPhoneVerified())
            .status(user.getStatus() != null ? user.getStatus().name() : "ACTIVE")
            .createdAt(user.getCreatedAt())
            .build();
        }

}
