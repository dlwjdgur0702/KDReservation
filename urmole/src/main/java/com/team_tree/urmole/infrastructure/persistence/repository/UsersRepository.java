package com.team_tree.urmole.infrastructure.persistence.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.team_tree.urmole.infrastructure.persistence.entity.UsersEntity;


public interface UsersRepository extends JpaRepository<UsersEntity, Long> {

    Optional<UsersEntity> findByEmail(String email); //이메일로 사용자 정보를 가져옴
    //자동으로 SELECT * FROM users WHERE email = ? 쿼리를 생성
}
