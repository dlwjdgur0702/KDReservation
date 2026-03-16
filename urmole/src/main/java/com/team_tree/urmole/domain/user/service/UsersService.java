package com.team_tree.urmole.domain.user.service;


import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import com.team_tree.urmole.interfaces.dto.request.user.UsersRegisterDTO;
import com.team_tree.urmole.interfaces.dto.request.user.UsersResetPasswordReqDTO;
import com.team_tree.urmole.interfaces.dto.response.user.UsersRespDTO;


public interface UsersService {

    public UsersRespDTO findById(Long id);

    public Page<UsersRespDTO> findAll(Pageable pageable);

    public UsersRespDTO register(UsersRegisterDTO dto);



    public boolean resetPassword(UsersResetPasswordReqDTO dto);

    public boolean verifyPhoneNumber();
}