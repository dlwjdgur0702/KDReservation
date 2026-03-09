package com.team_tree.urmole.interfaces.dto.response.user;

import java.time.LocalDateTime;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class UsersRespDTO { //정보 조회
    private Long id;

    private String email; //우리가 생각하는 id로 사용
    private String name;
    private String phone;
    private boolean phoneVerified;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;
}

