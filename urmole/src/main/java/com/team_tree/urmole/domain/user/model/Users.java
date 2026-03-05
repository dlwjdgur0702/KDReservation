package com.team_tree.urmole.domain.user.model;

import java.time.LocalDateTime;

import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedDate;

import com.team_tree.urmole.interfaces.dto.request.user.UsersUpdateDTO;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "tbl_user")
@Getter
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class Users {

    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Id
    private Long id;

    @Column(unique = true, nullable = false) //이메일은 중복 방지, 필수값
    private String email; //우리가 생각하는 id로 사용
    private String name;
    private String password; //암호화된 비번이 저장
    private String phone;
    private boolean phoneVerified;
    private String provider; //oauth 구글, 카카오, 네이버
    private String providerId; //oauth 구글, 카카오, 네이버
    private String status;

    @Enumerated(EnumType.STRING) //Enum을 문자열로 저장
    private Role role;

    @CreatedDate
    @Column(updatable = false) //생성 시간은 수정 불가
    private LocalDateTime createdAt;

    @LastModifiedDate
    private LocalDateTime updatedAt;

    public void registerUser(String encodedPassword, Role role) {
        this.password = encodedPassword;
        this.role = role;
        this.status = "ACTIVE"; //기본 설정
    }

    public void updateProfile(UsersUpdateDTO dto) { //프로필 정보 수정 전용 메소드
        if(dto.getName() != null) this.name = dto.getName();
        if(dto.getEmail() != null) this.email = dto.getEmail();
        if(dto.getPhone() != null) this.phone = dto.getPhone();

        if(dto.getPassword() != null) this.password = dto.getPassword();
    }
}
