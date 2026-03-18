package com.team_tree.urmole.domain.user.model;

import java.time.LocalDateTime;
import java.util.Collection;
import java.util.List;
import java.util.stream.Collectors;

import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.User;

import jakarta.persistence.Column;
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
public class Users extends User{

    public Users(String email, String password, List<Role> roles) {
        super(email, password, roles.stream().map(role -> new SimpleGrantedAuthority("ROLE_" + role.label())).collect(Collectors.toList()));
    }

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

    @Enumerated(EnumType.STRING) //Enum을 문자열로 저장
    private List<Role> role;

    @CreatedDate
    @Column(updatable = false) //생성 시간은 수정 불가
    private LocalDateTime createdAt;

    @LastModifiedDate
    private LocalDateTime updatedAt;

}

