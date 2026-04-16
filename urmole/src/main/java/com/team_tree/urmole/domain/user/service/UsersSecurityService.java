package com.team_tree.urmole.domain.user.service;

import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.team_tree.urmole.domain.user.exception.UsersRuntimeException;
import com.team_tree.urmole.domain.user.model.Users;
import com.team_tree.urmole.global.error.exception.GlobalRuntimeException;
import com.team_tree.urmole.infrastructure.persistence.entity.UsersEntity;
import com.team_tree.urmole.infrastructure.persistence.repository.UsersRepository;

import lombok.RequiredArgsConstructor;
import lombok.extern.log4j.Log4j2;

@Service
@RequiredArgsConstructor
@Log4j2
public class UsersSecurityService implements UserDetailsService{
    
    private final UsersRepository usersRepository;

    @Transactional(readOnly = true)
    public UserDetails loadUserByUsername(String email) throws UsernameNotFoundException, UsersRuntimeException {
        // 이메일로 사용자 조회
        
        UsersEntity user = usersRepository.findByEmail(email).orElseThrow(() -> GlobalRuntimeException.ENTITY_NOT_FOUND());

        if(!"LOCAL".equals(user.getProvider())) {
            throw UsersRuntimeException.SOCIAL_USER_LOGIN_NOT_ALLOWED();
        } //가입 경로 체크

  
        // Security 전용 User 객체 생성
        return Users.fromEntity(user);
    }
}

