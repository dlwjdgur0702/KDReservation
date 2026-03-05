package com.team_tree.urmole.interfaces.rest.users;

import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.team_tree.urmole.domain.user.service.UsersService;
import com.team_tree.urmole.interfaces.dto.request.user.UsersRegisterDTO;

import lombok.RequiredArgsConstructor;
import lombok.extern.log4j.Log4j2;

@RestController
@RequiredArgsConstructor
@Log4j2
@RequestMapping("/api/users")
public class UsersController {

    private final UsersService usersService;

   



    
}
