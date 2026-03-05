package com.team_tree.urmole.domain.user.service;


import com.team_tree.urmole.interfaces.dto.request.user.UsersRegisterDTO;
import com.team_tree.urmole.interfaces.dto.request.user.UsersUpdateDTO;
import com.team_tree.urmole.interfaces.dto.response.user.UsersRespDTO;


public interface UsersService {

    public UsersRespDTO findById(Long id);

    public UsersRespDTO register(UsersRegisterDTO dto);

    public UsersRespDTO update(Long id, UsersUpdateDTO dto);


}