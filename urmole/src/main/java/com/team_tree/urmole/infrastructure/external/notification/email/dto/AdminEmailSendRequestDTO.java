package com.team_tree.urmole.infrastructure.external.notification.email.dto;

import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@NoArgsConstructor
public class AdminEmailSendRequestDTO {

    private String to; //userDetail.email
    private String subject; //관리자가 작성한 제목
    private String content; //관리자가 작성한 내용
    
}
