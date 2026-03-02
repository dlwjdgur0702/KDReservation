package com.team_tree.urmole.domain.user.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.team_tree.urmole.domain.user.model.Users;


public interface UsersRepositroy extends JpaRepository<Users, Long> {

    Optional<Users> findByName(String name);
    
}
