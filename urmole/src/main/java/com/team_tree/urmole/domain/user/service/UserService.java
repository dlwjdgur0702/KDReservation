package com.team_tree.urmole.domain.user.service;

import java.util.Optional;

import org.springframework.stereotype.Service;

import com.team_tree.urmole.domain.user.model.Users;
import com.team_tree.urmole.domain.user.repository.UsersRepository;

import lombok.RequiredArgsConstructor;

@RequiredArgsConstructor
@Service
public class UserService {

    private final UsersRepository usersRepository;

    public Users getUser(Long id) { //사용자를 찾는다.

        if (id == null) {
            return exception()
        }
        this.usersRepository.findById(id);

        return null;
        
    }
    
}
