package com.team_tree.urmole.domain.user.service;

import org.modelmapper.ModelMapper;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.team_tree.urmole.domain.user.model.Role;
import com.team_tree.urmole.domain.user.model.Users;
import com.team_tree.urmole.domain.user.repository.UsersRepository;
import com.team_tree.urmole.interfaces.dto.request.user.UsersRegisterDTO;
import com.team_tree.urmole.interfaces.dto.request.user.UsersUpdateDTO;
import com.team_tree.urmole.interfaces.dto.response.user.UsersRespDTO;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class UsersServiceImpl implements UsersService {

    private final UsersRepository usersRepository;
    private final ModelMapper modelMapper;
    private final PasswordEncoder passwordEncoder;

    @Override
    public UsersRespDTO findById(Long id) {  //Id 찾기
        Users user = usersRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found"));
        return modelMapper.map(user, UsersRespDTO.class);
    }

    @Override
    @Transactional
    public UsersRespDTO register(UsersRegisterDTO dto) { //Id 생성
        Users user = modelMapper.map(dto, Users.class);
        String encodedPassword = passwordEncoder.encode(dto.getPassword()); //비번 암호화
        user.registerUser(encodedPassword, Role.user);
        
        Users savedUser = usersRepository.save(user);
        return modelMapper.map(savedUser, UsersRespDTO.class);
    }

    @Override
    @Transactional
    public UsersRespDTO update(Long id, UsersUpdateDTO dto) { 
        Users user = usersRepository.findById(id) //사용자 조회
                .orElseThrow(() -> new RuntimeException("User not found"));
                user.updateProfile(dto);
        return modelMapper.map(user, UsersRespDTO.class);
    }


}
