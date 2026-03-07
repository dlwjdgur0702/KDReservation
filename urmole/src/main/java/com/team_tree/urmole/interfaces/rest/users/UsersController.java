package com.team_tree.urmole.interfaces.rest.users;

import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.team_tree.urmole.domain.user.service.UsersService;
import com.team_tree.urmole.interfaces.dto.request.user.UsersRegisterDTO;
import com.team_tree.urmole.interfaces.dto.request.user.UsersUpdateDTO;
import com.team_tree.urmole.interfaces.dto.response.user.UsersRespDTO;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.log4j.Log4j2;

import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.GetMapping;
// import org.springframework.web.bind.annotation.RequestParam;



@RestController
@Log4j2
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UsersController {

    private final UsersService usersService;

    @PostMapping("/register")
    public Map<String, String> register(@RequestBody UsersRegisterDTO usersRegisterDTO) {

        log.info("UsersRegisterDTO : " + usersRegisterDTO);
        UsersRespDTO registerUser = usersService.register(usersRegisterDTO);
        return Map.of("email", registerUser.getEmail());
    }

    @GetMapping("/update/{id}") //이메일이나 ID를 경로 변수로 받음
    public ResponseEntity<UsersRespDTO> update(
        @PathVariable("id") Long id,
        @Valid @RequestBody UsersUpdateDTO dto) {

        log.info("수정 페이지 데이터 조회중... 대상 ID : " + id);

        //서비스로 기존 사용자 정보를 DTO로 변환하여 가져옴
        UsersRespDTO updatedUser = usersService.update(id, dto);

        return ResponseEntity.ok(updatedUser);
    }

}