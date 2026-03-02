package com.team_tree.urmole.domain.user.model;

import java.time.LocalDateTime;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Table
@Getter
@Entity
@AllArgsConstructor
@NoArgsConstructor
public class Users {

    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Id
    private Long id;
    private String email;
    private String name;
    private String phone;
    private boolean phoneVerified;
    private String provider; //oauth 구글, 카카오, 네이버
    private String providerId; //oauth 구글, 카카오, 네이버
    private String status;
    private Role role;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
