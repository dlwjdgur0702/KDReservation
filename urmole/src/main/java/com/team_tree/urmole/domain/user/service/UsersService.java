package com.team_tree.urmole.domain.user.service;

import com.team_tree.urmole.interfaces.dto.request.user.UsersCreateDTO;
import com.team_tree.urmole.interfaces.dto.request.user.UsersUpdateDTO;
import com.team_tree.urmole.interfaces.dto.response.user.UsersRespDTO;

import com.team_tree.urmole.domain.user.model.Users;
import com.team_tree.urmole.domain.user.repository.UsersRepositroy;

public interface UsersService {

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