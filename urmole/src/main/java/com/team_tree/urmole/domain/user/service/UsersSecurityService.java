package com.team_tree.urmole.domain.user.service;

import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.team_tree.urmole.domain.user.model.Users;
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
    public UserDetails loadUserByUsername(String email) throws UsernameNotFoundException {
        // 이메일로 사용자 조회
        log.info(email);
        UsersEntity user = usersRepository.findByEmail(email).orElseThrow(() 
        -> new UsernameNotFoundException("사용자를 찾을 수 없습니다."));
        log.info("test: ",user);
        // Security 전용 User 객체 생성
        return Users.fromEntity(user);
    }
}

