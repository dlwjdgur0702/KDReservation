package com.team_tree.urmole.interfaces.rest.users;

import java.util.Map;

import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.team_tree.urmole.domain.user.model.Users;
import com.team_tree.urmole.domain.user.service.UsersService;
import com.team_tree.urmole.interfaces.dto.request.user.UsersRegisterDTO;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.log4j.Log4j2;

import org.springframework.web.bind.annotation.PostMapping;

@RestController
@Log4j2
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UsersController {

    private final UsersService usersService;

    @PostMapping("/register")
    public Map<String, String> register(@Valid @RequestBody UsersRegisterDTO usersRegisterDTO) {

        log.info("UsersRegisterDTO : " + usersRegisterDTO);
        Users registerUser = usersService.register(usersRegisterDTO);
        return Map.of("email", registerUser.getEmail());
    }

    

}