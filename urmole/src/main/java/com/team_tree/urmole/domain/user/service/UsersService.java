package com.team_tree.urmole.domain.user.service;

import org.modelmapper.ModelMapper;
import org.springframework.stereotype.Service;

import com.team_tree.urmole.domain.user.model.Users;
import com.team_tree.urmole.domain.user.repository.UsersRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class UsersService {

    private final UsersRepository usersRepository;

    private final ModelMapper modelMapper;

    public Users getUser(Long id) { //사용자를 찾는다.

        if (id == null) {
            return exception()
        }
        this.usersRepository.findById(id);

        return null;
        
    }

    public Users create(Long id, String password, String eamil, String phone) {//회원가입
          
        // Match match = modelMapper.map(dto, Match.class);

        // if (match == null) { throw MatchMapperException.debug(); }

        // Match savedMatch = matchRepository.save(match);

        // return modelMapper.map(savedMatch, MatchDTO.class);

    }

    
    
}
