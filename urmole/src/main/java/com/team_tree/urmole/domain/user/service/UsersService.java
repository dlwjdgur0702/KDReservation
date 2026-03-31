package com.team_tree.urmole.domain.user.service;


import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;

import com.team_tree.urmole.domain.user.model.Users;
import com.team_tree.urmole.interfaces.dto.request.user.UsersRegisterDTO;


public interface UsersService {

    public Users findById(Long id);

    public Page<Users> findAll(Pageable pageable);

    public Users register(UsersRegisterDTO dto);

    public void addRole(Long id, String role);

    public ResponseEntity<Users> verifyUserInfoByToken(String token);


    // public boolean resetPassword(UsersResetPasswordReqDTO dto);

    // public boolean verifyPhoneNumber();
}