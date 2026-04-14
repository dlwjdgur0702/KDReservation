package com.team_tree.urmole.domain.user.model;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.User;

import com.team_tree.urmole.infrastructure.persistence.entity.UsersEntity;

import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

@Getter
@Setter
@ToString
public class Users extends User {

    public Users(String email, String password, List<Role> roles) {
        super(email, password, roles.stream().map(role -> 
            new SimpleGrantedAuthority("ROLE_" + role.name())).collect(Collectors.toList()));
        this.email = email;
        this.roles = roles;
        this.name = null;
        this.phone = null;
        this.phoneVerified = false;
        this.provider = null;
        this.providerId = null;
        this.createdAt = LocalDateTime.now();
        this.updatedAt = LocalDateTime.now();
    }

    private Long id;
    private String email; //우리가 생각하는 id로 사용
    private String name;
    private String phone;
    private Boolean phoneVerified = false;
    private String provider; //oauth 구글, 카카오, 네이버
    private String providerId; //oauth 구글, 카카오, 네이버

    private List<Role> roles;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;

    //delFlag 대체, status 추가
    private UserStatus status = UserStatus.ACTIVE; //기본값

    public UsersEntity toEntity() {
        return UsersEntity.builder()
                .id(id)
                .email(email)
                .name(name)
                .phone(phone)
                .phoneVerified(phoneVerified)
                .provider(provider)
                .providerId(providerId)
                .roles(roles)
                .createdAt(createdAt)
                .updatedAt(updatedAt)
                .status(status)
                .build();
    }

    public static Users fromEntity(UsersEntity entity) {

        Users user = new Users(entity.getEmail(), entity.getPassword(), entity.getRoles());
        user.setId(entity.getId());
        user.setName(entity.getName());
        user.setPhone(entity.getPhone());
        user.setPhoneVerified(entity.isPhoneVerified());
        user.setProvider(entity.getProvider());
        user.setProviderId(entity.getProviderId());
        user.setCreatedAt(entity.getCreatedAt());
        user.setUpdatedAt(entity.getUpdatedAt());
        user.setStatus(entity.getStatus());
        return user;
    }

    public Map<String, Object> getClaims() {
        Map<String, Object> claims = new HashMap<>();
        List<String> roles = this.getRoles().stream().map(role -> role.name()).toList();
        claims.put("id", this.getId());
        claims.put("email", this.getEmail());
        claims.put("name", this.getName());
        claims.put("phone", this.getPhone());
        claims.put("phoneVerified", this.getPhoneVerified());
        claims.put("provider", this.getProvider());
        claims.put("providerId", this.getProviderId());
        claims.put("roles", roles);
        
        return claims;
    }
}

