package com.team_tree.urmole.infrastructure.persistence.entity;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedDate;

import com.team_tree.urmole.domain.user.model.Role;
import com.team_tree.urmole.domain.user.model.UserStatus;

import jakarta.persistence.Column;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.ToString;

@Entity
@Table(name = "tbl_user")
@Getter
@ToString
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class UsersEntity {
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Id
    private Long id;

    @Column(unique = true, nullable = false) //중복 방지, 필수값
    private String email; //우리가 생각하는 id로 사용

    // @Column(unique = true, nullable = false)
    private String name;
    private String password; //암호화된 비번이 저장

    @Column(unique = true, nullable = true)
    private String phone;
    private Boolean phoneVerified;

    private String provider; //oauth 구글, 카카오, 네이버
    private String providerId; //oauth 구글, 카카오, 네이버

    @ElementCollection
    @Enumerated(EnumType.STRING) //Enum을 문자열로 저장
    @Builder.Default
    private final List<Role> roles = new ArrayList<>();

    @CreatedDate
    @Column(updatable = false) //생성 시간은 수정 불가
    private LocalDateTime createdAt;

    @LastModifiedDate
    private LocalDateTime updatedAt;

    //TODO : 추후 enum으로 변경 (활동/휴먼/탈퇴)
    private Boolean delFlag;

    @Enumerated(EnumType.STRING)
    private UserStatus status;


    public void addRole(Role role) {
        roles.add(role);
    }

    public void removeRole(Role role) {
        roles.remove(role);
    }
    
    public void updatePassword(String encodedPassword) {
        this.password = encodedPassword;
    }

    public void updateIdentifyVerification(String name, String phoneNumber) {
        this.name = name;
        this.phone = phoneNumber;
        this.phoneVerified = true;
    }
}

