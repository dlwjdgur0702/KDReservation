package com.team_tree.urmole.interfaces.rest.users;

import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.team_tree.urmole.domain.user.model.Users;
import com.team_tree.urmole.domain.user.service.UsersService;
import com.team_tree.urmole.interfaces.dto.request.user.UsersRegisterDTO;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.log4j.Log4j2;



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

    @PutMapping("/{id}/roles")
    public ResponseEntity<Boolean> addRole(@PathVariable("id") Long id, @RequestParam("role") String role) {
        log.info("Adding role '{}' to user with ID {}", role, id);
        usersService.addRole(id, role);
        return ResponseEntity.ok(true);
    }

    @GetMapping("/{id}")
    public ResponseEntity<Users> findById(@PathVariable("id") Long id) {
        return ResponseEntity.ok(usersService.findById(id));
    }

    @GetMapping("/me")
    public ResponseEntity<Users> getUserInfo(@RequestParam String token) {
        return usersService.verifyUserInfoByToken(token);
    }
    
}