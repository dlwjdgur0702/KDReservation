package com.team_tree.urmole.domain.user.service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.team_tree.urmole.domain.user.exception.UsersRuntimeException;
import com.team_tree.urmole.domain.user.model.Role;
import com.team_tree.urmole.domain.user.model.Users;
import com.team_tree.urmole.global.common.util.JWTUtil;
import com.team_tree.urmole.global.error.exception.GlobalRuntimeException;
import com.team_tree.urmole.infrastructure.persistence.entity.UsersEntity;
import com.team_tree.urmole.infrastructure.persistence.repository.UsersRepository;
import com.team_tree.urmole.interfaces.dto.request.auth.GoogleUserInfo;
import com.team_tree.urmole.interfaces.dto.request.auth.KakaoUserInfo;
import com.team_tree.urmole.interfaces.dto.request.user.UsersRegisterDTO;

import lombok.RequiredArgsConstructor;
import lombok.extern.log4j.Log4j2;

@Log4j2
@Service
@RequiredArgsConstructor
public class UsersServiceImpl implements UsersService {

    private final UsersRepository usersRepository;
    private final PasswordEncoder passwordEncoder;

    // modelMapper 대신 fromEntity custom mapper 사용.
    // private final ModelMapper modelMapper;

    @Override
    @Transactional
    public Users register(UsersRegisterDTO dto) { // Id 생성

        if (usersRepository.existsByEmail(dto.getEmail())) {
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
                .createdAt(LocalDateTime.now())
                .updatedAt(LocalDateTime.now())
                .build();

        usersRepository.save(entity);

        return Users.fromEntity(entity);
    }

    @Override
    @Transactional(readOnly = true)
    public Users findById(Long id) { // Id 찾기
        UsersEntity entity = getOne(id);
        return Users.fromEntity(entity);
    }

    @Override
    @Transactional(readOnly = true)
    public Users findByEmail(String email) { // 이메일 찾기
        UsersEntity entity = usersRepository.findByEmail(email).orElseThrow(() -> GlobalRuntimeException.ENTITY_NOT_FOUND());
        return Users.fromEntity(entity);
    }

    @Override
    public Page<Users> findAll(Pageable pageable) {
        // TODO Auto-generated method stub
        throw new UnsupportedOperationException("Unimplemented method 'findAll'");
    }

    private UsersEntity getOne(Long id) {
        return usersRepository.findById(id)
                .orElseThrow(() -> GlobalRuntimeException.ENTITY_NOT_FOUND());
    }

    @Override
    @Transactional
    public void addRole(Long id, String role) {
        Optional<Role> or = Optional.ofNullable(Role.valueOf(role));

        if (!or.isPresent()) {
            throw UsersRuntimeException.USER_ROLE_INCORRECT();
        }

        Role result = or.get();
        UsersEntity entity = getOne(id);
        if (entity.getRoles().contains(result)) {
            throw UsersRuntimeException.USER_ROLE_EXSIST();
        }

        entity.addRole(result);
        usersRepository.save(entity);
    }

    @Transactional
    public Users kakaoRegister(KakaoUserInfo userInfo) {
        String email = userInfo.getKakaoAccount().getEmail();
        String name = userInfo.getKakaoAccount().getProfile().getNickname();
        String providerId = userInfo.getId().toString();
        LocalDateTime now = LocalDateTime.now();

        Optional<UsersEntity> entity = usersRepository.findByEmail(email);
        
        if (entity.isPresent()) {
            Users user = Users.fromEntity(entity.get());
        return user;
        } else {
            UsersEntity entityBuilder = UsersEntity.builder()
                    .email(email)
                    .password(UUID.randomUUID().toString())
                    .phone(null)
                    .phoneVerified(false)
                    .createdAt(now)
                    .updatedAt(now)
                    .name(name)
                    .provider("KAKAO")
                    .providerId(providerId)
                    .roles(List.of(Role.USER))
                    .build();
            Users savedUser = Users.fromEntity(usersRepository.save(entityBuilder));
            return savedUser;
        }
    }

    @Transactional
    public Users googleRegister(GoogleUserInfo userInfo) {
        String email = userInfo.getEmail();
        String name = userInfo.getName();
        String providerId = userInfo.getSub(); //구글의 고유 ID
        LocalDateTime now = LocalDateTime.now();

        Optional<UsersEntity> entity = usersRepository.findByEmail(email);

        if (entity.isPresent()) {
            Users user = Users.fromEntity(entity.get());
            return user;
        } else {
            UsersEntity entityBuilder = UsersEntity.builder()
                    .email(email)
                    .password(UUID.randomUUID().toString())
                    .phone(null)
                    .phoneVerified(false)
                    .createdAt(now)
                    .updatedAt(now)
                    .name(name)
                    .provider("GOOGLE")
                    .providerId(providerId)
                    .roles(List.of(Role.USER)) //기본 권한
                    .build();
            Users savedUser = Users.fromEntity(usersRepository.save(entityBuilder));
            return savedUser;
        }
    }

    @Override
    @Transactional
    public ResponseEntity<Users> verifyUserInfoByToken(String token) {
        Map<String, Object> claims = JWTUtil.validateToken(token);
        String email = (String) claims.get("email");
        UsersEntity entity = usersRepository.findByEmail(email).orElseThrow(() -> GlobalRuntimeException.ENTITY_NOT_FOUND());
        return ResponseEntity.ok(Users.fromEntity(entity));
    }
}   
