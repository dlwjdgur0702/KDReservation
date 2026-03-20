package com.team_tree.urmole.domain.user.service;

import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.team_tree.urmole.domain.user.exception.UsersRuntimeException;
import com.team_tree.urmole.domain.user.model.Role;
import com.team_tree.urmole.domain.user.model.Users;
import com.team_tree.urmole.global.error.exception.GlobalRuntimeException;
import com.team_tree.urmole.infrastructure.persistence.entity.UsersEntity;
import com.team_tree.urmole.infrastructure.persistence.repository.UsersRepository;
import com.team_tree.urmole.interfaces.dto.request.user.UsersRegisterDTO;

import lombok.RequiredArgsConstructor;
import lombok.extern.log4j.Log4j2;

@Service
@RequiredArgsConstructor
@Log4j2
public class UsersServiceImpl implements UsersService {

    private final UsersRepository usersRepository;
    private final PasswordEncoder passwordEncoder;

    // modelMapper 대신 fromEntity custom mapper 사용.
    // private final ModelMapper modelMapper;
    
    @Override
    @Transactional
    public Users register(UsersRegisterDTO dto) { // Id 생성

        if (usersRepository.findByEmail(dto.getEmail()).isPresent()) {
            throw UsersRuntimeException.USER_ALREADY_EXISTS();
         // 이메일 중복 검사
        }

        if (dto.getEmail() == null || !dto.getEmail().contains("@")) {
            throw UsersRuntimeException.INVALID_EAMIL_FORMAT();
        // 이메일 형식 검사
        }   
        
        if (dto.getPassword() == null || dto.getPassword().length() < 8) {
            throw UsersRuntimeException.INVALID_PASSWORD_FORMAT();
        // 비밀번호 형식 검사
        }

        String encodedPassword = passwordEncoder.encode(dto.getPassword()); // 비번 암호화
        
        UsersEntity entity = UsersEntity.builder()
                .email(dto.getEmail())
                .password(encodedPassword)
                .name(dto.getName())
                .roles(List.of(Role.USER))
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
        return usersRepository.findById(id).orElseThrow(() -> GlobalRuntimeException.ENTITY_NOT_FOUND());
    }

    @Override
    public void addRole(Long id, String role) {
        Role foundRole = null;
        for (Role r : Role.values()) {
            if (r.name().equalsIgnoreCase(role)) {
                log.debug("Found role: " + r);
                foundRole = r;
                break;
            }
        }

        if (foundRole == null) {
            throw UsersRuntimeException.USER_ROLE_INCORRECT();
        }

        UsersEntity entity = getOne(id);
        entity.addRole(foundRole);
        usersRepository.save(entity);
    }
}
