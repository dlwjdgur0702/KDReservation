package com.team_tree.urmole.domain.user.service;

import org.modelmapper.ModelMapper;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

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
    public UsersRespDTO create(UsersRegisterDTO dto) { //Id 생성
        dto.setPassword(passwordEncoder.encode(dto.getPassword()));
        Users user = modelMapper.map(dto, Users.class);
        Users savedUser = usersRepository.save(user);
        return modelMapper.map(savedUser, UsersRespDTO.class);
    }

    @Override
    @Transactional
    public UsersRespDTO update(Long id, UsersUpdateDTO dto) { //Id 수정
        Users user = usersRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found"));
        modelMapper.map(dto, user);
        Users updatedUser = usersRepository.save(user);
        return modelMapper.map(updatedUser, UsersRespDTO.class);
    }


    
}
