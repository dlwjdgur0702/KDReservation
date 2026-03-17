package com.team_tree.urmole.domain.user.service;

import org.modelmapper.ModelMapper;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.team_tree.urmole.domain.user.model.Role;
import com.team_tree.urmole.domain.user.model.Users;
import com.team_tree.urmole.domain.user.repository.UsersRepository;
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
    public UsersRespDTO findById(Long id) {  //Id 찾기
        Users user = usersRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found"));
        return modelMapper.map(user, UsersRespDTO.class);
    }

    @Override
    @Transactional
    public UsersRespDTO register(UsersRegisterDTO dto) { //Id 생성

        if(usersRepository.findByEmail(dto.getEmail()).isPresent()) {
            throw new RuntimeException("이미 존재하는 이메일입니다.");
        } //이메일 중복 검사

        String encodedPassword = passwordEncoder.encode(dto.getPassword()); //비번 암호화
        
        Users user = Users.builder()
            .email(dto.getEmail())
            .password(encodedPassword)
            .name(dto.getName())
            .phone(null)
            .phoneVerified(false)
            .provider(null)
            .providerId(null)
            .role(Role.user)
            .build(); //User 생성
        
        Users savedUser = usersRepository.save(user);
        return modelMapper.map(savedUser, UsersRespDTO.class);
    }

    @Override
    public Page<UsersRespDTO> findAll(Pageable pageable) {
        // TODO Auto-generated method stub
        throw new UnsupportedOperationException("Unimplemented method 'findAll'");
    }

    @Override
    public boolean resetPassword(UsersResetPasswordReqDTO dto) {
        // TODO Auto-generated method stub
        throw new UnsupportedOperationException("Unimplemented method 'resetPassword'");
    }

    @Override
    public boolean verifyPhoneNumber() {
        // TODO Auto-generated method stub
        throw new UnsupportedOperationException("Unimplemented method 'verifyPhoneNumber'");
    }

}
