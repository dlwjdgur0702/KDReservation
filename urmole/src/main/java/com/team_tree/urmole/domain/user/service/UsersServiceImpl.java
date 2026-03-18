package com.team_tree.urmole.domain.user.service;

import java.util.List;

import org.modelmapper.ModelMapper;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.team_tree.urmole.domain.user.model.Role;
import com.team_tree.urmole.domain.user.model.Users;
import com.team_tree.urmole.infrastructure.persistence.entity.UsersEntity;
import com.team_tree.urmole.infrastructure.persistence.repository.UsersRepository;
import com.team_tree.urmole.interfaces.dto.request.user.UsersRegisterDTO;
import com.team_tree.urmole.interfaces.dto.request.user.UsersResetPasswordReqDTO;
import com.team_tree.urmole.interfaces.dto.response.user.UsersRespDTO;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class UsersServiceImpl implements UsersService {

    private final UsersRepository usersRepository;
    private final ModelMapper modelMapper;
    private final PasswordEncoder passwordEncoder;

    @Override
    @Transactional
    public Users register(UsersRegisterDTO dto) { // Id 생성

        if (usersRepository.findByEmail(dto.getEmail()).isPresent()) {
            throw new RuntimeException("이미 존재하는 이메일입니다.");
        } // 이메일 중복 검사

        String encodedPassword = passwordEncoder.encode(dto.getPassword()); // 비번 암호화
        
        UsersEntity entity = UsersEntity.builder()
                .email(dto.getEmail())
                .password(encodedPassword)
                .name(dto.getName())
                .roles(List.of(Role.user))
                .build();

        usersRepository.save(entity);

        return Users.fromEntity(entity);
    }

    @Override
    public Users findById(Long id) { // Id 찾기
        UsersEntity entity = getOne(id);
        return Users.fromEntity(entity);
    }

    @Override
    public Page<Users> findAll(Pageable pageable) {
        // TODO Auto-generated method stub
        throw new UnsupportedOperationException("Unimplemented method 'findAll'");
    }

    private UsersEntity getOne(Long id) {
        // TODO: 에러 처리
        return usersRepository.findById(id).orElseThrow();
    }
}
