package com.team_tree.urmole.interfaces.rest.users;

import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.team_tree.urmole.application.service.auth.KakaoOauthService;

import lombok.RequiredArgsConstructor;
import lombok.extern.log4j.Log4j2;

@RestController
@RequestMapping("/api/oauth")
@RequiredArgsConstructor
@Log4j2
public class KakaoController {

    private final KakaoOauthService kakaoOauthService;

    @PostMapping("kakao")
    public ResponseEntity<?> KakaoLogin(@RequestParam("code") String code) {
        return kakaoOauthService.kakaoLogin(code);
    }

    // @PostMapping("kakao/user")
    // public ResponseEntity<?> getUserInfoFromToken() {}


}
