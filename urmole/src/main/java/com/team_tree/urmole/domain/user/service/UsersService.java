package com.team_tree.urmole.domain.user.service;

import org.modelmapper.ModelMapper;
import org.springframework.stereotype.Service;

import com.team_tree.urmole.domain.user.model.Users;
import com.team_tree.urmole.domain.user.repository.UsersRepositroy;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class UsersService {

    private final UsersRepositroy usersRepositroy;
    private final ModelMapper modelMapper;

    public Users create(Long id, String password, String eamil, String phone) {//회원가입
          
        // Match match = modelMapper.map(dto, Match.class);

        // if (match == null) { throw MatchMapperException.debug(); }

        // Match savedMatch = matchRepository.save(match);

        // return modelMapper.map(savedMatch, MatchDTO.class);

    }

    
}
